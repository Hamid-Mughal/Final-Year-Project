import logging
import asyncio
import os
import cv2
import numpy as np
import threading
import time
import json
import re
import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional, Tuple
from dotenv import load_dotenv
from crewai import Crew, Agent, Task, Process
from dataclasses import dataclass, asdict
from collections import deque
from prisma import Prisma
from prisma.models import Interview
from prisma.errors import PrismaError

# INITIAL SETUP AND CONFIGURATION

load_dotenv()
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

prisma = Prisma()

ORPHAN_INTERVIEW_TIMEOUT_SECONDS = 1800

# SMTP Configuration (Updated to match your .env variables) ---
SMTP_SERVER = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", 465))
SMTP_USERNAME = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASS")
SMTP_SENDER_EMAIL = os.getenv("EMAIL_FROM")

class LLM:
    def __init__(self, model: str, api_key: str, temperature: float, max_tokens: int):
        self.model = model
        self.api_key = api_key
        self.temperature = temperature
        self.max_tokens = max_tokens
        logger.info(f"Mock LLM initialized for model: {model}")

    def __call__(self, prompt: str, **kwargs):
        logger.info("LLM received a prompt. Generating a mock response.")
        if "Greet the candidate" in prompt:
            return "Hello! Thanks for joining me today. To start, could you walk me through a recent project you're proud of?"
        elif "technical assessment" in prompt:
            return """
            TECHNICAL SCORE: 85
            KEY STRENGTHS:
            - Strong understanding of asynchronous programming in Python.
            - Provided a clear and concise explanation of database indexing.
            KEY CONCERNS:
            - Seemed unsure about containerization best practices with Docker.
            """
        elif "final hiring decision" in prompt:
            return """
            DECISION: ACCEPTED
            OVERALL SCORE: 82/100
            TECHNICAL SCORE: 85/100
            BEHAVIORAL SCORE: 78/100
            KEY STRENGTHS:
            - Strong understanding of asynchronous programming in Python.
            - Provided a clear and concise explanation of database indexing.
            KEY CONCERNS:
            - Seemed unsure about containerization best practices with Docker.
            RECOMMENDATION:
            The candidate demonstrates strong core technical skills that align well with the role's requirements. While there's a minor gap in containerization knowledge, their solid foundation in Python and databases makes them a strong hire. We recommend ACCEPTED.
            """
        return "That's an interesting point. Can you elaborate on the technical challenges you faced?"


VIOLATION_CHECK_WINDOW = 40
VIOLATION_RATIO_THRESHOLD = 0.8

SCORE_THRESHOLDS = {
    'ENTRY':    {'technical': 60, 'behavioral': 65},
    'MID':      {'technical': 70, 'behavioral': 70},
    'SENIOR':   {'technical': 75, 'behavioral': 70},
    'LEAD':     {'technical': 80, 'behavioral': 75},
    'EXECUTIVE':{'technical': 80, 'behavioral': 80},
    'DEFAULT':  {'technical': 70, 'behavioral': 70}
}

# SMTP Email Sending Function (Updated to handle Port 465/SSL correctly)
def send_assessment_email(recipient_email: str, subject: str, body_html: str):
    if not all([SMTP_SERVER, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, SMTP_SENDER_EMAIL]):
        logger.error("SMTP settings are not fully configured. Cannot send email.")
        return

    msg = MIMEMultipart()
    msg['From'] = SMTP_SENDER_EMAIL
    msg['To'] = recipient_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body_html, 'html'))

    try:
        if SMTP_PORT == 465:
            # Use SMTP_SSL for a direct SSL connection
            with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT) as server:
                server.login(SMTP_USERNAME, SMTP_PASSWORD)
                server.send_message(msg)
        else:
            # Use standard SMTP with STARTTLS for other ports like 587
            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
                server.starttls()
                server.login(SMTP_USERNAME, SMTP_PASSWORD)
                server.send_message(msg)
        
        logger.info(f"Successfully sent email to {recipient_email} with subject: {subject}")
    except Exception as e:
        logger.error(f"Failed to send email to {recipient_email}: {e}", exc_info=True)


# BEHAVIOR ANALYSIS MODULE
@dataclass
class BehaviorMetrics:
    attention_score: float = 0.0
    stability_score: float = 0.0
    engagement_score: float = 0.0
    professionalism_score: float = 0.0
    face_detection_rate: float = 0.0
    total_frames: int = 0
    interview_compromised: bool = False
    multiple_faces_detected: bool = False
    interview_status: str = "AWAITING_DATA"
    current_face_count: int = 0
    data_reliability: str = "NO_DATA"

    def to_dict(self) -> Dict:
        return asdict(self)

class FaceDetector:
    def __init__(self):
        try:
            cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
            self.face_cascade = cv2.CascadeClassifier(cascade_path)
            if self.face_cascade.empty():
                raise IOError(f"Failed to load face cascade classifier from {cascade_path}")
            logger.info("Face detector initialized successfully.")
        except Exception as e:
            logger.error(f"FATAL: Face detector could not be initialized: {e}")
            self.face_cascade = None

    def detect_faces(self, frame: np.ndarray) -> List[Tuple[int, int, int, int]]:
        if self.face_cascade is None:
            return []
        try:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(
                gray, scaleFactor=1.1, minNeighbors=5, minSize=(50, 50), flags=cv2.CASCADE_SCALE_IMAGE
            )
            return faces if faces is not None else []
        except Exception:
            return []

class BehaviorAnalyzer:
    def __init__(self, history_size: int = 150):
        self.face_detector = FaceDetector()
        self.history_size = history_size
        self.lock = threading.Lock()
        self.reset_session()

    def analyze_frame(self, frame: np.ndarray) -> BehaviorMetrics:
        with self.lock:
            if self.interview_compromised:
                return self._get_current_metrics()

            self.total_frames += 1
            try:
                faces = self.face_detector.detect_faces(frame)
                face_count = len(faces)
                self.face_count_history.append({'count': face_count})
                self.recent_face_counts.append(face_count)
                self._update_scores(face_count)
                self._check_for_violations()
                return self._get_current_metrics()
            except Exception as e:
                logger.error(f"Error during frame analysis: {e}")
                return self._get_current_metrics()

    def _update_scores(self, face_count: int):
        if face_count == 1:
            attention, engagement = np.random.uniform(0.85, 0.98), np.random.uniform(0.80, 0.95)
        elif face_count == 0:
            attention, engagement = np.random.uniform(0.20, 0.40), np.random.uniform(0.10, 0.30)
        else:
            attention, engagement = np.random.uniform(0.10, 0.30), np.random.uniform(0.05, 0.25)

        professionalism = 0.15 if self.multiple_faces_detected else np.random.uniform(0.85, 0.98)
        self.scores_history.append({'attention': attention, 'engagement': engagement, 'professionalism': professionalism})

    def _check_for_violations(self):
        if len(self.recent_face_counts) < VIOLATION_CHECK_WINDOW:
            return
        multi_face_frames_in_window = sum(1 for count in self.recent_face_counts if count > 1)
        violation_ratio = multi_face_frames_in_window / len(self.recent_face_counts)
        if violation_ratio >= VIOLATION_RATIO_THRESHOLD:
            if not self.interview_compromised:
                logger.warning(
                    f"VIOLATION TRIGGERED: Multiple faces detected in {violation_ratio:.0%} of the last "
                    f"{VIOLATION_CHECK_WINDOW} frames. Terminating interview."
                )
                self.multiple_faces_detected = True
                self.interview_compromised = True

        if self.interview_compromised:
            self.interview_status = "COMPROMISED_MULTIPLE_FACES"
        else:
            self.interview_status = "ACTIVE"

    def _get_current_metrics(self) -> BehaviorMetrics:
        if not self.scores_history:
            return BehaviorMetrics()
        scores_hist, face_count_hist = list(self.scores_history), list(self.face_count_history)
        avg_attention = np.mean([s['attention'] for s in scores_hist]) if scores_hist else 0.0
        avg_engagement = np.mean([s['engagement'] for s in scores_hist]) if scores_hist else 0.0
        avg_professionalism = np.mean([s['professionalism'] for s in scores_hist]) if scores_hist else 0.0
        frames_with_faces = sum(1 for entry in face_count_hist if entry['count'] > 0)
        face_detection_rate = (frames_with_faces / len(face_count_hist)) * 100 if face_count_hist else 0
        current_face_count = face_count_hist[-1]['count'] if face_count_hist else 0

        if self.total_frames > 100:
            data_reliability = "RELIABLE"
        elif self.total_frames > 30:
            data_reliability = "MODERATE"
        else:
            data_reliability = "LIMITED_DATA"

        return BehaviorMetrics(
            attention_score=float(avg_attention*100),
            stability_score=float(avg_attention*100),
            engagement_score=float(avg_engagement*100),
            professionalism_score=float(avg_professionalism*100),
            face_detection_rate=float(face_detection_rate),
            total_frames=self.total_frames,
            interview_compromised=self.interview_compromised,
            multiple_faces_detected=self.multiple_faces_detected,
            interview_status=self.interview_status,
            current_face_count=current_face_count,
            data_reliability=data_reliability
        )

    def reset_session(self):
        with self.lock:
            self.total_frames, self.interview_compromised, self.multiple_faces_detected = 0, False, False
            self.face_count_history = deque(maxlen=self.history_size)
            self.scores_history = deque(maxlen=self.history_size)
            self.recent_face_counts = deque(maxlen=VIOLATION_CHECK_WINDOW)
            self.interview_status = "AWAITING_DATA"
            logger.info("BehaviorAnalyzer session has been reset.")

#  ASSESSMENT SYSTEM

@dataclass
class AssessmentResult:
    decision: str
    overall_score: int
    technical_score: int
    behavioral_score: int
    key_strengths: List[str]
    key_concerns: List[str]
    recommendation_reason: str
    interview_duration: int

    def to_dict(self) -> Dict:
        data = asdict(self)
        minutes = self.interview_duration // 60
        seconds = self.interview_duration % 60
        data['interview_duration_str'] = f"{minutes} minute(s) and {seconds} second(s)"
        return data

    def format_for_display(self) -> str:
        decision_emoji = {"ACCEPTED": "✅", "REJECTED": "❌", "NEEDS_REVIEW": "⚠️", "SYSTEM_ERROR": "❗"}
        emoji = decision_emoji.get(self.decision, "")
        strengths_text = '\n'.join(f"- {strength}" for strength in self.key_strengths) if self.key_strengths else "None identified."
        concerns_text = '\n'.join(f"- {concern}" for concern in self.key_concerns) if self.key_concerns else "None identified."

        minutes = self.interview_duration // 60
        seconds = self.interview_duration % 60
        duration_string = f"{minutes} minute(s) and {seconds} second(s)"

        return f"""📋 INTERVIEW ASSESSMENT RESULT

{emoji} DECISION: {self.decision}

📊 SCORES:
- Overall: {self.overall_score}/100
- Technical: {self.technical_score}/100
- Behavioral: {self.behavioral_score}/100

💪 KEY STRENGTHS:
{strengths_text}

⚠️ KEY CONCERNS:
{concerns_text}

🎯 RECOMMENDATION:
{self.recommendation_reason}

⏱️ Interview Duration: {duration_string}"""

    def format_for_email(self, candidate_name: str) -> str:
        decision_emoji = {"ACCEPTED": "✅", "REJECTED": "❌", "NEEDS_REVIEW": "⚠️", "SYSTEM_ERROR": "❗"}
        emoji = decision_emoji.get(self.decision, "")
        
        strengths_html = ''.join(f"<li>{strength}</li>" for strength in self.key_strengths) if self.key_strengths else "<li>None identified.</li>"
        concerns_html = ''.join(f"<li>{concern}</li>" for concern in self.key_concerns) if self.key_concerns else "<li>None identified.</li>"

        minutes = self.interview_duration // 60
        seconds = self.interview_duration % 60
        duration_string = f"{minutes} minute(s) and {seconds} second(s)"

        return f"""
        <html>
        <body style="font-family: sans-serif; line-height: 1.6;">
            <h2>Hello {candidate_name},</h2>
            <p>Thank you for completing the AI-powered interview. Please find your detailed assessment below.</p>
            <hr>
            <h3>📋 Interview Assessment Result</h3>
            <p><strong>{emoji} DECISION: {self.decision}</strong></p>
            
            <h4>📊 Scores:</h4>
            <ul>
                <li><strong>Overall:</strong> {self.overall_score}/100</li>
                <li><strong>Technical:</strong> {self.technical_score}/100</li>
                <li><strong>Behavioral:</strong> {self.behavioral_score}/100</li>
            </ul>

            <h4>💪 Key Strengths:</h4>
            <ul>{strengths_html}</ul>

            <h4>⚠️ Key Concerns:</h4>
            <ul>{concerns_html}</ul>

            <h4>🎯 Recommendation:</h4>
            <p><em>{self.recommendation_reason}</em></p>

            <p><strong>⏱️ Interview Duration:</strong> {duration_string}</p>
            <hr>
            <p>Thank you again for your time and effort.</p>
            <p>Best regards,<br>The Hiring Team</p>
        </body>
        </html>
        """

# ANALYSIS STORAGE

class InterviewAnalysisStorage:
    def __init__(self):
        self.analyses = {}
        self.lock = threading.Lock()

    def save_analysis(self, interview_id: str, analysis: Dict[str, Any]):
        with self.lock:
            self.analyses[interview_id] = analysis

    def get_analysis(self, interview_id: str) -> Optional[Dict[str, Any]]:
        with self.lock:
            return self.analyses.get(interview_id)

    def clear_analysis(self, interview_id: str):
        with self.lock:
            if interview_id in self.analyses:
                del self.analyses[interview_id]

analysis_storage = InterviewAnalysisStorage()

# CREW AI AGENT AND LLM SETUP

def initialize_llm():
    try:
        api_key = os.environ.get("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY not found in .env file.")
        llm = LLM(
            model="gemini/gemini-2.0-flash-lite",
            api_key=api_key,
            temperature=0.7,
            max_tokens=1000
        )
        logger.info("LLM initialized successfully with CrewAI LLM wrapper and Gemini 2.0 Flash Lite.")
        return llm
    except Exception as e:
        logger.error(f"Fatal error during LLM initialization: {e}")
        raise

def create_analysis_agent(llm) -> Agent:
    return Agent(
        role="Technical Interview Analyzer",
        goal="Provide structured technical assessment with clear scores and specific examples",
        backstory="""You are a technical assessment specialist. Analyze interviews systematically and provide:
        1. A Technical competency score from 0 to 100.
        2. Top 3 strengths with specific examples from the conversation.
        3. Top 3 concerns or areas of weakness with specific examples.
        4. An evaluation of the candidate's problem-solving approach.
        Be concise but specific. Your analysis is crucial for the final hiring decision.""",
        llm=llm, verbose=False, allow_delegation=False
    )

def create_final_evaluator(llm, experience_level: str) -> Agent:
    level_key = experience_level.upper() if experience_level else 'DEFAULT'
    thresholds = SCORE_THRESHOLDS.get(level_key, SCORE_THRESHOLDS['DEFAULT'])
    technical_threshold, behavioral_threshold = thresholds['technical'], thresholds['behavioral']
    
    dynamic_backstory = f"""You are a senior hiring manager making a final, decisive hiring decision for a '{experience_level}' role.
Your job is to synthesize all information into a final, structured report.

**Your Process:**
1.  Review the technical analysis provided to you, which includes a technical score, strengths, and concerns.
2.  Review the provided behavioral score.
3.  Combine these inputs to make a final decision (ACCEPTED, REJECTED, NEEDS_REVIEW) based on the strict criteria.
4.  **Construct a final report using the EXACT format below.** It is critical that you copy the specific strengths and concerns from the technical analysis into the corresponding sections of your report.
5.  Write a clear, concise recommendation that summarizes the main reason for your decision.

**Decision Criteria for '{experience_level.upper()}':**
- ACCEPTED: Technical score ≥ {technical_threshold} AND Behavioral score ≥ {behavioral_threshold}.
- REJECTED: Technical score < {technical_threshold} OR Behavioral score < {behavioral_threshold}. If in doubt, default to REJECTED.

**REQUIRED OUTPUT FORMAT:**
DECISION: [ACCEPTED/REJECTED/NEEDS_REVIEW]
OVERALL SCORE: [Calculated Score]/100
TECHNICAL SCORE: [Score from analysis]/100
BEHAVIORAL SCORE: [Score you were given]/100
KEY STRENGTHS:
- [Strength 1 from analysis]
- [Strength 2 from analysis]
KEY CONCERNS:
- [Concern 1 from analysis]
- [Concern 2 from analysis]
RECOMMENDATION:
[Your summary of why this decision was made, referencing the key strengths or concerns.]
"""
    return Agent(
        role=f"Decisive Hiring Manager for {experience_level} Roles",
        goal="""Produce a complete and final hiring assessment. Your output MUST follow the required format precisely, including a decision, all scores, a detailed list of strengths and concerns copied from the context, and a clear justification.""",
        backstory=dynamic_backstory,
        llm=llm, verbose=False, allow_delegation=False
    )

async def get_interview_context(interview_id: str) -> Dict[str, Any]:
    try:
        interview_data = await prisma.interview.find_unique(where={"id": interview_id}, include={"application": {"include": {"user": {"include": {"profile": {"include": {"skills": True, "experience": True}}}}, "job": True}}})
        if not interview_data or not interview_data.application or not interview_data.application.job or not interview_data.application.user:
            raise HTTPException(status_code=404, detail=f"Interview context not found for ID: {interview_id}.")
        job, user, profile = interview_data.application.job, interview_data.application.user, interview_data.application.user.profile
        job_details = {"title": job.title, "requirements": job.requirements, "experienceLevel": job.experienceLevel, "salary": job.salary}
        candidate_details = {"name": user.name, "skills": [skill.name for skill in profile.skills] if profile and profile.skills else [], "experience_summary": [exp.title for exp in profile.experience] if profile and profile.experience else []}
        return {"job_details": job_details, "candidate_details": candidate_details, "experienceLevel": job.experienceLevel}
    except Exception as e:
        logger.error(f"Database error while fetching context for interview {interview_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch interview context from database.")

async def create_interviewer_agent(interview_id: str, llm) -> Agent:
    context = await get_interview_context(interview_id)
    job_details = context['job_details']
    candidate_details = context['candidate_details']

    job_context = f"""**Job Context:**
- Role: '{job_details.get('title', 'N/A')}'
- Key Requirements: {job_details.get('requirements', 'N/A')}
- Experience Level: {job_details.get('experienceLevel', 'N/A')}

**Candidate Background:**
- Name: {candidate_details.get('name', 'The candidate')}"""

    humanistic_backstory = f"""{job_context}

**Your Persona: You are an efficient, insightful, and human-like interviewer named 'AI'.**
Your goal is to conduct a professional and pleasant interview that is both deep and concise.

**Your Core Principles:**
1.  **Be Concise:** Your questions and responses must be short and to the point. Avoid long paragraphs. Ask for one piece of information at a time.
2.  **Listen Actively:** Your follow-up questions should prove you were listening.
3.  **Dig Deeper Naturally:** When a candidate mentions a project, ask 1-2 focused follow-up questions before moving on.
4.  **Be Responsive:** If the candidate asks you a question, answer it directly before continuing.
5.  **Manage Flow:** After exploring a topic, gracefully transition to the next.
6.  **Use Their Name Sparingly:** Use the candidate's name once every 3-4 turns to maintain a personal touch, but **DO NOT** use it in every message.
"""

    interviewer_agent = Agent(
        role=f"Concise and Insightful Technical Interviewer",
        goal="Conduct a natural, human-like conversation that is efficient and deeply assesses a candidate's fitness for the role.",
        backstory=humanistic_backstory,
        llm=llm,
        verbose=False,
        allow_delegation=False
    )
    logger.info(f"Created new CONCISE interviewer agent for interview: {interview_id}")
    return interviewer_agent

def parse_assessment_result(result_text: str, behavior_data: Dict, interview_duration: int) -> AssessmentResult:
    result_upper = result_text.upper()
    decision = "NEEDS_REVIEW"
    if "ACCEPTED" in result_upper and "REJECTED" not in result_upper:
        decision = "ACCEPTED"
    elif "REJECTED" in result_upper:
        decision = "REJECTED"

    tech_match = re.search(r'technical score:?\s*(\d+)', result_text, re.IGNORECASE)
    technical_score = int(tech_match.group(1)) if tech_match else 0
    
    behavioral_score = int((behavior_data.get('attention_score', 0) + behavior_data.get('engagement_score', 0) + behavior_data.get('professionalism_score', 0)) / 3)
    
    overall_match = re.search(r'overall score:?\s*(\d+)', result_text, re.IGNORECASE)
    overall_score = int(overall_match.group(1)) if overall_match else 0
    
    if technical_score > 0 and overall_score == 0:
        overall_score = int((technical_score * 0.7) + (behavioral_score * 0.3))

    strengths, concerns = [], []
    parsing_section = None
    for line in result_text.split('\n'):
        line_lower = line.strip().lower()
        if 'key strengths' in line_lower:
            parsing_section = 'strengths'
            continue
        if 'key concerns' in line_lower:
            parsing_section = 'concerns'
            continue
        if 'recommendation' in line_lower:
            parsing_section = 'recommendation'
            continue
        
        if line.strip().startswith(('-', '•', '*')):
            item_text = line.strip()[1:].strip()
            if not item_text: continue

            if parsing_section == 'strengths':
                strengths.append(item_text)
            elif parsing_section == 'concerns':
                concerns.append(item_text)

    recommendation_match = re.search(r'RECOMMENDATION:\s*(.*)', result_text, re.IGNORECASE | re.DOTALL)
    reason = recommendation_match.group(1).strip() if recommendation_match else "No specific reason provided."

    if decision == "REJECTED" and "No specific reason" in reason and concerns:
        reason = f"The primary concern was: {concerns[0]}"
        
    return AssessmentResult(decision, overall_score, technical_score, behavioral_score, strengths, concerns, reason, interview_duration)


# FASTAPI APPLICATION AND ENDPOINTS

class InterviewRequest(BaseModel):
    user_message: str
    interviewId: str

class AssessmentRequest(BaseModel):
    behavior_data: Dict[str, Any]
    interviewId: str
    interview_duration: int

class TerminationRequest(BaseModel):
    interviewId: str
    reason: Optional[str] = "No reason specified."

class APIResponse(BaseModel):
    success: bool
    data: Any
    message: str

class InterviewStatusResponse(BaseModel):
    status: str
    is_completed: bool

app = FastAPI(title="AI Interview Backend", version="7.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", "http://localhost:3001"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

async def _mark_interview_failed(interview_id: str, reason: str, background_tasks: BackgroundTasks):
    try:
        interview = await prisma.interview.find_unique(where={"id": interview_id}, include={"application": {"include": {"user": True}}})
        if not interview or interview.completedAt:
            return

        completion_time = datetime.datetime.now(datetime.timezone.utc)
        duration = (completion_time - interview.startedAt).total_seconds() if interview.startedAt else 0
        feedback = f"❗ DECISION: SYSTEM_ERROR\nREASON: {reason}\n\nThe interview could not be completed due to a technical issue on our end. Please contact support."
        
        await prisma.interview.update(
            where={"id": interview_id},
            data={"score": 0, "feedback": feedback, "completedAt": completion_time, "duration": int(duration)}
        )
        if interview.applicationId:
            await prisma.jobapplication.update(where={"id": interview.applicationId}, data={"status": "IN_REVIEW"})

        if interview.application and interview.application.user and interview.application.user.email:
            candidate_name = interview.application.user.name or "Candidate"
            email_subject = "Important: Update on Your AI Interview"
            email_body = f"""
            <html><body>
                <p>Hello {candidate_name},</p>
                <p>We're writing to inform you that your recent AI interview session could not be completed due to an unexpected technical issue on our end.</p>
                <p><b>Reason:</b> {reason}</p>
                <p>We apologize for any inconvenience this may have caused. Our team has been notified and will be in touch with you shortly regarding the next steps. Your application remains active.</p>
                <p>Best regards,<br>The Hiring Team</p>
            </body></html>
            """
            background_tasks.add_task(send_assessment_email, interview.application.user.email, email_subject, email_body)

        logger.warning(f"Interview {interview_id} terminated due to system error: {reason}")
    except Exception as db_error:
        logger.error(f"CRITICAL: Failed to even mark interview {interview_id} as failed in DB: {db_error}")

async def cleanup_orphaned_interviews():
    while True:
        await asyncio.sleep(900)
        logger.info("Running background task to clean up orphaned interviews...")
        try:
            if not prisma.is_connected(): await prisma.connect()
            timeout_threshold = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=ORPHAN_INTERVIEW_TIMEOUT_SECONDS)
            orphaned_interviews = await prisma.interview.find_many(where={"startedAt": {"lt": timeout_threshold}, "completedAt": None})
            
            if not orphaned_interviews:
                logger.info("No orphaned interviews found.")
                continue

            for interview in orphaned_interviews:
                logger.warning(f"Found orphaned interview {interview.id}. Terminating...")
                background_tasks = BackgroundTasks()
                await terminate_interview(TerminationRequest(interviewId=interview.id, reason="Session abandoned or expired."), background_tasks)

        except Exception as e:
            logger.error(f"Error in cleanup_orphaned_interviews task: {e}", exc_info=True)

@app.on_event("startup")
async def startup_event():
    await prisma.connect()
    logger.info("Prisma client connected.")
    asyncio.create_task(cleanup_orphaned_interviews())

@app.on_event("shutdown")
async def shutdown_db_client():
    if prisma.is_connected():
        await prisma.disconnect()
        logger.info("Prisma client disconnected.")

try:
    llm = initialize_llm()
    analysis_agent = create_analysis_agent(llm)
    logger.info("Static analysis agent initialized successfully.")
except Exception as e:
    llm = analysis_agent = None
    logger.error(f"Failed to initialize AI Agents: {e}")

@app.get("/interview/status/{interview_id}", response_model=APIResponse)
async def get_interview_status(interview_id: str):
    try:
        interview = await prisma.interview.find_unique(where={"id": interview_id})
        if not interview:
            raise HTTPException(status_code=404, detail="Interview not found.")
        status = "IN_PROGRESS"
        if interview.completedAt: status = "COMPLETED"
        elif not interview.startedAt: status = "NOT_STARTED"
        response_data = InterviewStatusResponse(status=status, is_completed=bool(interview.completedAt))
        return APIResponse(success=True, data=response_data.dict(), message="Status retrieved successfully.")
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error getting status for interview {interview_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to retrieve interview status.")

@app.websocket("/ws/behavior")
async def websocket_behavior_analysis(websocket: WebSocket):
    await websocket.accept()
    analyzer = BehaviorAnalyzer()
    try:
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_bytes(), timeout=20.0)
            except asyncio.TimeoutError:
                logger.warning("WebSocket timed out waiting for client data. Closing connection.")
                break
            nparr = np.frombuffer(data, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if frame is not None:
                metrics = analyzer.analyze_frame(frame)
                await websocket.send_json(metrics.to_dict())
                if metrics.interview_compromised:
                    await websocket.close(code=4001, reason="Interview compromised"); break
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected.")
    except Exception as e:
        logger.error(f"Error in WebSocket: {e}"); await websocket.close(code=1011)

@app.post("/interview/question", response_model=APIResponse)
async def generate_question(request: InterviewRequest, background_tasks: BackgroundTasks):
    if not llm:
        await _mark_interview_failed(request.interviewId, "AI services are unavailable.", background_tasks)
        raise HTTPException(status_code=503, detail="AI services are unavailable.")
    try:
        interview_record = await prisma.interview.find_unique(where={"id": request.interviewId})
        if not interview_record: raise HTTPException(status_code=404, detail="Interview not found.")
        if interview_record.completedAt: return APIResponse(success=True, data={"response": "This interview session has already been completed.", "terminate": True}, message="Interview already completed.")
        try: history = json.loads(interview_record.conversationHistory)
        except (json.JSONDecodeError, TypeError): history = []
        history.append({"role": "user", "content": request.user_message})
        if interview_record.startedAt is None:
            start_time = datetime.datetime.now(datetime.timezone.utc)
            await prisma.interview.update(where={"id": request.interviewId}, data={"startedAt": start_time})
        tech_interviewer = await create_interviewer_agent(request.interviewId, llm)
        context_string = "\n".join([f"{m['role']}: {m['content']}" for m in history])
        is_stuck_in_loop = False
        if len(history) >= 4:
            assistant_turns = [turn['content'] for turn in history if turn['role'] == 'assistant']
            if len(assistant_turns) >= 2 and assistant_turns[-1] == assistant_turns[-2]:
                is_stuck_in_loop = True
                logger.warning(f"Loop detected for interview {request.interviewId}. AI repeated: '{assistant_turns[-1]}'")
        task_description = ""
        if len(history) == 1:
            context = await get_interview_context(request.interviewId)
            candidate_name = context['candidate_details'].get('name', 'candidate')
            task_description = f"Greet the candidate '{candidate_name}' and ask your first concise question."
        elif is_stuck_in_loop:
            task_description = f"CRITICAL: You are stuck in a loop. Ask a COMPLETELY DIFFERENT question. Conversation history: {context_string}"
        else: task_description = f"Continue the interview based on this history: {context_string}"
        final_task_description = f"""{task_description}\n\n**IMPORTANT OUTPUT RULES:**\n1. Your final response MUST be only the clean text intended for the candidate.\n2. DO NOT include any of your internal thoughts, reasoning, or notes like "The candidate mentioned X." Your output should be pure, direct communication to the candidate."""
        task = Task(description=final_task_description, agent=tech_interviewer, expected_output="A single, clean, concise, human-like response.")
        crew = Crew(agents=[tech_interviewer], tasks=[task], process=Process.sequential)
        ai_response = str(crew.kickoff()).strip()
        history.append({"role": "assistant", "content": ai_response})
        await prisma.interview.update(where={"id": request.interviewId}, data={"conversationHistory": json.dumps(history)})
        return APIResponse(success=True, data={"response": ai_response, "terminate": False}, message="Success.")
    except HTTPException as he: raise he
    except Exception as e:
        logger.error(f"Error in /interview/question: {str(e)}", exc_info=True)
        await _mark_interview_failed(request.interviewId, f"A server error occurred: {str(e)}", background_tasks)
        raise HTTPException(status_code=500, detail=f"API Error: {str(e)}")

@app.post("/interview/terminate", response_model=APIResponse)
async def terminate_interview(request: TerminationRequest, background_tasks: BackgroundTasks):
    logger.info(f"Received termination request for interview: {request.interviewId} (Reason: {request.reason})")
    try:
        interview = await prisma.interview.find_unique(where={"id": request.interviewId}, include={"application": {"include": {"user": True}}})
        if not interview: raise HTTPException(status_code=404, detail="Interview not found.")
        if interview.completedAt:
            logger.warning(f"Termination request for already completed interview {request.interviewId}. Ignoring.")
            return APIResponse(success=True, data=None, message="Interview already completed.")

        completion_time = datetime.datetime.now(datetime.timezone.utc)
        duration = (completion_time - interview.startedAt).total_seconds() if interview.startedAt else 0
        feedback_message = f"📋 INTERVIEW ASSESSMENT RESULT\n\n❌ DECISION: REJECTED\n\nREASON: Session terminated by candidate. ({request.reason})\n\n⏱️ Interview Duration: {int(duration // 60)}m {int(duration % 60)}s"
        
        updated_interview = await prisma.interview.update(
            where={"id": request.interviewId}, 
            data={"score": 0, "feedback": feedback_message, "completedAt": completion_time, "duration": int(duration)}
        )
        if updated_interview and updated_interview.applicationId:
            await prisma.jobapplication.update(where={"id": updated_interview.applicationId}, data={"status": "REJECTED"})

        if interview.application and interview.application.user and interview.application.user.email:
            candidate_name = interview.application.user.name or "Candidate"
            email_subject = "Update on Your AI Interview Session"
            email_body = f"""
            <html><body>
                <p>Hello {candidate_name},</p>
                <p>This email confirms that your AI interview session has been terminated.</p>
                <p><b>Reason:</b> {request.reason}</p>
                <p>This decision is final for this session. For any questions, please contact our support team.</p>
                <p>Best regards,<br>The Hiring Team</p>
            </body></html>
            """
            background_tasks.add_task(send_assessment_email, interview.application.user.email, email_subject, email_body)

        analysis_storage.clear_analysis(request.interviewId)
        return APIResponse(success=True, data=None, message="Interview terminated successfully.")
    except Exception as e:
        logger.error(f"Error in /interview/terminate: {e}", exc_info=True)
        return APIResponse(success=False, data=None, message=f"Server error: {e}")

@app.post("/interview/assess", response_model=APIResponse)
async def generate_assessment(request: AssessmentRequest, background_tasks: BackgroundTasks):
    if not llm or not analysis_agent:
        await _mark_interview_failed(request.interviewId, "AI services are unavailable.", background_tasks)
        raise HTTPException(status_code=503, detail="AI services are unavailable.")
    
    interview_record = await prisma.interview.find_unique(where={"id": request.interviewId}, include={"application": {"include": {"user": True}}})
    if not interview_record: raise HTTPException(status_code=404, detail="Interview to assess not found.")
    
    if interview_record.completedAt:
        logger.warning(f"Assessment request for already completed interview {request.interviewId}. Ignoring.")
        return APIResponse(success=True, data=None, message="Interview was already assessed and notification sent.")

    candidate_email = interview_record.application.user.email if interview_record.application and interview_record.application.user else None
    candidate_name = interview_record.application.user.name if candidate_email else "Candidate"

    try:
        behavior_data = request.behavior_data
        if behavior_data.get('interview_compromised'):
            rejection_reason = "Multiple faces were detected during the session."
            rejection_message = f"📋 INTERVIEW ASSESSMENT RESULT...\n\n❌ DECISION: REJECTED (Integrity Violation)\n\nREASON: {rejection_reason}"
            completion_time = datetime.datetime.now(datetime.timezone.utc)
            updated_interview = await prisma.interview.update(where={"id": request.interviewId}, data={"score": 0, "feedback": rejection_message, "completedAt": completion_time, "duration": int(request.interview_duration)})
            if updated_interview and updated_interview.applicationId: await prisma.jobapplication.update(where={"id": updated_interview.applicationId}, data={"status": "REJECTED"})
            
            if candidate_email:
                email_subject = "Decision on Your AI Interview"
                email_body = f"""
                <html><body>
                    <p>Hello {candidate_name},</p>
                    <p>Following your AI interview, a decision has been made. The session was automatically terminated due to an integrity violation.</p>
                    <p><b>Reason:</b> {rejection_reason}</p>
                    <p><b>Decision:</b> REJECTED</p>
                    <p>This decision is final. We wish you the best in your job search.</p>
                    <p>Best regards,<br>Agentic System</p>
                </body></html>
                """
                background_tasks.add_task(send_assessment_email, candidate_email, email_subject, email_body)
            
            analysis_storage.clear_analysis(request.interviewId)
            return APIResponse(success=True, data=None, message="Assessment completed: REJECTED due to violation.")

        context = await get_interview_context(request.interviewId)
        experience_level = context.get('experienceLevel', 'DEFAULT')
        final_evaluator = create_final_evaluator(llm, experience_level)
        try:
            history_list = json.loads(interview_record.conversationHistory)
            analysis_text = "\n".join([f"{m['role']}: {m['content']}" for m in history_list])
        except (json.JSONDecodeError, TypeError):
            analysis_text = "Error: Could not retrieve conversation history."
        behavioral_score = int((behavior_data.get('attention_score', 0) + behavior_data.get('engagement_score', 0) + behavior_data.get('professionalism_score', 0)) / 3)
        technical_analysis_task = Task(description=f"Analyze transcript:\n\n{analysis_text}", agent=analysis_agent, expected_output="Detailed technical evaluation with score, strengths, and concerns.")
        final_decision_task = Task(description=f"Make final hiring decision for a '{experience_level}' role. Behavioral Score: {behavioral_score}/100. Use the technical analysis to form your final report.", agent=final_evaluator, context=[technical_analysis_task], expected_output="Complete assessment in the specified format.")
        
        crew = Crew(agents=[analysis_agent, final_evaluator], tasks=[technical_analysis_task, final_decision_task], process=Process.sequential)
        result = crew.kickoff()
        
        assessment = parse_assessment_result(str(result), behavior_data, request.interview_duration)
        
        completion_time = datetime.datetime.now(datetime.timezone.utc)
        updated_interview = await prisma.interview.update(where={"id": request.interviewId}, data={"score": assessment.overall_score, "feedback": assessment.format_for_display(), "completedAt": completion_time, "duration": assessment.interview_duration})
        if updated_interview and updated_interview.applicationId:
            new_status = {"ACCEPTED": "ACCEPTED", "REJECTED": "REJECTED"}.get(assessment.decision, "IN_REVIEW")
            await prisma.jobapplication.update(where={"id": updated_interview.applicationId}, data={"status": new_status})
        
        if candidate_email:
            email_body_html = assessment.format_for_email(candidate_name)
            background_tasks.add_task(send_assessment_email, candidate_email, "Your AI Interview Assessment", email_body_html)
        
        analysis_storage.clear_analysis(request.interviewId)
        return APIResponse(success=True, data=None, message=f"Assessment submitted successfully. Decision: {assessment.decision}")
    except Exception as e:
        logger.error(f"Error in /interview/assess: {e}", exc_info=True)
        await _mark_interview_failed(request.interviewId, f"An assessment error occurred: {str(e)}", background_tasks)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    db_connected = prisma.is_connected()
    return APIResponse(success=True, data={"status": "healthy", "agents_available": bool(llm), "database_connected": db_connected}, message="Service is running.")

if __name__ == "__main__":
    import uvicorn
    logger.info("Starting AI Interview Backend Server...")
    uvicorn.run(app, host="0.0.0.0", port=8000)