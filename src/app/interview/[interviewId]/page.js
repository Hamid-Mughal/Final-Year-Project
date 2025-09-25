"use client"

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Send, Bot, ClipboardCheck, Loader2, Timer,
  AlertTriangle, Ban, Camera, UserX, Clock,
  BrainCircuit, Mail, Wifi, WifiOff, VideoOff, ShieldAlert
} from "lucide-react";
import Loader from "@/components/Loader";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const API_WS_URL = API_BASE_URL.replace(/^http/, 'ws') + '/ws/behavior';

const INTERVIEW_DURATION_SECONDS = 900;
const WEBSOCKET_FAILURE_TIMEOUT_MS = 15000;

const CameraBox = ({ onBehaviorUpdate, isInterviewActive, behaviorData, onStreamEnd, onStreamFailure }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);
  const streamingIntervalRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState("loading");
  const [socketStatus, setSocketStatus] = useState("disconnected");
  const streamFailureTimeoutRef = useRef(null);

  useEffect(() => {
    if (isInterviewActive) {
      initializeCamera();
    } else {
      stopCameraAndStream();
    }
    return () => stopCameraAndStream();
  }, [isInterviewActive]);

  useEffect(() => {
    if (!isInterviewActive) {
      if (streamFailureTimeoutRef.current) clearTimeout(streamFailureTimeoutRef.current);
      return;
    }

    if (socketStatus === 'disconnected' || socketStatus === 'error') {
      if (!streamFailureTimeoutRef.current) {
        streamFailureTimeoutRef.current = setTimeout(() => {
          console.error("WebSocket connection lost for too long. Terminating.");
          onStreamFailure();
        }, WEBSOCKET_FAILURE_TIMEOUT_MS);
      }
    } else if (socketStatus === 'connected') {
      if (streamFailureTimeoutRef.current) {
        clearTimeout(streamFailureTimeoutRef.current);
        streamFailureTimeoutRef.current = null;
      }
    }
  }, [socketStatus, isInterviewActive, onStreamFailure]);


  const initializeCamera = async () => {
    try {
      setCameraStatus("requesting");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          console.warn("Camera stream track ended.");
          onStreamEnd();
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(() => {
            setCameraStatus("active");
            connectWebSocket();
          }).catch(err => {
            console.error("Error during video.play()", err);
            setCameraStatus("denied");
          });
        };
      }
    } catch (error) {
      console.error("Camera access error:", error);
      setCameraStatus("denied");
    }
  };

  const connectWebSocket = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;
    try {
      wsRef.current = new WebSocket(API_WS_URL);
      setSocketStatus("connecting");
      wsRef.current.onopen = () => { setSocketStatus("connected"); startStreaming(); };
      wsRef.current.onmessage = (event) => {
        try { const metrics = JSON.parse(event.data); onBehaviorUpdate(metrics); }
        catch (e) { console.warn("Invalid JSON from WebSocket"); }
      };
      wsRef.current.onerror = () => setSocketStatus("error");
      wsRef.current.onclose = () => { setSocketStatus("disconnected"); stopStreaming(); };
    } catch (error) { setSocketStatus("error"); }
  };

  const startStreaming = () => {
    if (streamingIntervalRef.current) clearInterval(streamingIntervalRef.current);
    streamingIntervalRef.current = setInterval(() => { if (wsRef.current?.readyState === WebSocket.OPEN) sendFrame(); }, 100);
  };

  const sendFrame = () => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !canvas || video.paused || video.ended) return;
    const context = canvas.getContext("2d");
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => { if (blob && wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.send(blob); }, "image/jpeg", 0.7);
  };

  const stopStreaming = () => { if (streamingIntervalRef.current) { clearInterval(streamingIntervalRef.current); streamingIntervalRef.current = null; } };

  const stopCameraAndStream = () => {
    stopStreaming();
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraStatus("stopped"); setSocketStatus("disconnected");
  };

  const faceDetected = behaviorData.current_face_count > 0;
  const multipleFacesDetected = behaviorData.multiple_faces_detected;

  return (
    <div className="bg-white rounded-xl shadow-md p-4">
      <h3 className="font-semibold text-gray-800 mb-3">Camera Feed</h3>
      <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden relative">
        <video ref={videoRef} className="w-full h-full object-cover rounded-lg" autoPlay playsInline muted />
        <canvas ref={canvasRef} className="hidden" />
        {cameraStatus === "requesting" && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 text-white"><p>Requesting camera access...</p></div>}
        {cameraStatus === "denied" && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 text-white text-center"><div><p className="text-red-600 mb-2 font-bold">Camera Access Denied.</p><p className="text-sm">The interview cannot continue without camera. Please enable permissions and refresh the page.</p></div></div>}
        {cameraStatus === "active" && <div className="absolute top-2 right-2 p-1 bg-black bg-opacity-50 rounded text-white text-xs">Stream: {socketStatus === "connected" ? "ON" : socketStatus.toUpperCase()}</div>}
      </div>
      <div className="mt-3 text-sm text-gray-600">
        <div className="flex justify-between"><span>Face Detection:</span><span className={faceDetected ? "text-green-600" : "text-red-600"}>{faceDetected ? `${behaviorData.current_face_count} Face(s)` : "Not Detected"}</span></div>
        <div className="flex justify-between"><span>Interview Compromised:</span><span className={multipleFacesDetected ? "text-red-600 font-bold" : "text-green-600"}>{multipleFacesDetected ? "YES" : "No"}</span></div>
      </div>
    </div>
  );
};

const InterviewCautions = () => (
  <div className="p-4 h-full flex flex-col justify-center items-center text-gray-700">
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500" />
        <h2 className="mt-2 text-2xl font-bold text-gray-800">Interview Guidelines & Cautions</h2>
        <p className="mt-2 text-sm text-gray-600">
          Please read the following instructions carefully. Adhering to these guidelines is crucial for a successful interview.
        </p>
      </div>
      <ul className="space-y-4 text-left text-sm">
        <li className="flex items-start">
          <Camera className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-red-600" />
          <div>
            <span className="font-semibold">Mandatory Camera Access:</span> The interview cannot proceed without camera access. Please grant permission when prompted. Your camera must remain on for the entire duration.
          </div>
        </li>
        <li className="flex items-start">
          <Wifi className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-red-600" />
          <div>
            <span className="font-semibold">Stable Internet Required:</span> Ensure you have a continuous and stable internet connection. Disconnections may terminate the session automatically.
          </div>
        </li>
        <li className="flex items-start">
          <Ban className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-yellow-600" />
          <div>
            <span className="font-semibold">No Interruptions:</span> Do not refresh this page, navigate away, or switch to another window. Doing so will automatically terminate the interview.
          </div>
        </li>
        <li className="flex items-start">
          <UserX className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-red-600" />
          <div>
            <span className="font-semibold">Single Candidate Policy:</span> Only you should be in the camera frame. The presence of another person will result in immediate interview termination.
          </div>
        </li>
        <li className="flex items-start">
          <Clock className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-purple-600" />
          <div>
            <span className="font-semibold">Time Limit:</span> You have <strong>15 minutes</strong> to complete the interview. A timer will be visible once you begin. Manage your time wisely.
          </div>
        </li>
        <li className="flex items-start">
          <BrainCircuit className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-gray-600" />
          <div>
            <span className="font-semibold">AI-Powered Interview:</span> This session is conducted by a multi-agentic AI system for a fair and comprehensive evaluation.
          </div>
        </li>
        <li className="flex items-start">
          <Mail className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0 text-green-600" />
          <div>
            <span className="font-semibold">Results via Email:</span> Your detailed assessment and final decision will be sent to your registered email address after completion. Good luck!
          </div>
        </li>
      </ul>
    </div>
  </div>
);

const AIInterviewPage = () => {
  const router = useRouter();
  const params = useParams();
  const { interviewId } = params;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAllowed, setIsAllowed] = useState(null);
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [isInterviewTerminated, setIsInterviewTerminated] = useState(false);
  const [behaviorData, setBehaviorData] = useState({ current_face_count: 0, multiple_faces_detected: false, face_detection_rate: 0, professionalism_score: 0, data_reliability: 'NO_DATA', interview_status: 'AWAITING_DATA', total_frames: 0 });
  const messageEndRef = useRef(null);

  const [timeLeft, setTimeLeft] = useState(INTERVIEW_DURATION_SECONDS);
  const isCompletingRef = useRef(false);

  const [isPageLoading, setIsPageLoading] = useState(true);
  const [preCheck, setPreCheck] = useState({ camera: 'checking', message: 'Checking for camera...' });
  const offlineTimeoutRef = useRef(null);

  const apiCall = async (endpoint, method = 'POST', data = null) => {
    const config = { method, headers: { 'Content-Type': 'application/json' } };
    if (data) config.body = JSON.stringify(data);

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || result.message || 'API call failed');
      }
      return result;
    } catch (error) {
      console.error("API Call Error:", error);
      throw new Error(error.message || 'An unknown network error occurred.');
    }
  };

  useEffect(() => {
    const isFlowAllowed = localStorage.getItem("interviewFlowAllowed");
    if (!isFlowAllowed) {
      setIsAllowed(false);
      router.replace("/");
    } else {
      setIsAllowed(true);
    }
  }, [router]);

  useEffect(() => {
    const runPreFlightChecks = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasCamera = devices.some(device => device.kind === 'videoinput');
        if (hasCamera) {
          setPreCheck({ camera: 'ok', message: 'Camera found.' });
        } else {
          setPreCheck({ camera: 'failed', message: 'No camera detected. A camera is required to start the interview.' });
        }
      } catch (err) {
        setPreCheck({ camera: 'failed', message: 'Could not check for camera. Please ensure you grant browser permissions.' });
      }
      setIsPageLoading(false);
    };

    const checkInterviewStatus = async () => {
      if (!interviewId) {
        setIsPageLoading(false);
        setPreCheck({ camera: 'failed', message: 'No interview ID found in the URL.' });
        return;
      }
      try {
        const response = await apiCall(`/interview/status/${interviewId}`, 'GET');
        if (response.success && response.data.is_completed) {
          router.push('/');
        } else {
          runPreFlightChecks();
        }
      } catch (error) {
        console.error("Failed to check interview status", error);
        alert("Could not verify interview status. It might be invalid or expired.");
        router.push('/');
      }
    };
    checkInterviewStatus();
  }, [interviewId, router]);


  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (isInterviewStarted && !isInterviewTerminated) {
        const url = `${API_BASE_URL}/interview/terminate`;
        const payload = JSON.stringify({ interviewId, reason: "Candidate abandoned the session (closed tab/browser)." });
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(url, blob);
        event.preventDefault();
        event.returnValue = 'Are you sure you want to leave? Your interview will be terminated.';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [interviewId, isInterviewStarted, isInterviewTerminated]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && isInterviewStarted && !isInterviewTerminated && !isCompletingRef.current) {
        isCompletingRef.current = true;
        apiCall('/interview/terminate', 'POST', { interviewId, reason: "Candidate navigated away from the interview window." });

        setIsInterviewTerminated(true);
        setMessages(prev => [...prev, {
          id: `term-visibility-${Date.now()}`,
          content: 'Interview automatically terminated because you switched to another tab or window. Please remain focused on the interview screen for the entire duration.',
          sender: 'ai',
          isTermination: true,
          timestamp: new Date()
        }]);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [interviewId, isInterviewStarted, isInterviewTerminated]);

  useEffect(() => {
    const terminateForDisconnection = () => {
      if (!isCompletingRef.current) {
        setMessages(prev => [...prev, {
          id: `term-net-${Date.now()}`,
          content: 'Interview terminated due to a prolonged network disconnection.',
          sender: 'ai',
          isTermination: true,
          icon: WifiOff,
          timestamp: new Date()
        }]);
        apiCall('/interview/terminate', 'POST', { interviewId, reason: "Prolonged network disconnection." });
        setIsInterviewTerminated(true);
      }
    };

    const handleOnline = () => {
      if (offlineTimeoutRef.current) clearTimeout(offlineTimeoutRef.current);
      offlineTimeoutRef.current = null;
    };
    const handleOffline = () => {
      offlineTimeoutRef.current = setTimeout(terminateForDisconnection, 60000); // 1 minute
    };

    if (isInterviewStarted && !isInterviewTerminated) {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (offlineTimeoutRef.current) clearTimeout(offlineTimeoutRef.current);
    };
  }, [isInterviewStarted, isInterviewTerminated, interviewId]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isInterviewStarted || isInterviewTerminated) return;
    if (timeLeft <= 0 && !isCompletingRef.current) {
      setMessages(prev => [...prev, { id: `autoterm-${Date.now()}`, content: 'Time is up! The interview will now be completed. Your assessment will be sent via email.', sender: 'ai', isTermination: true, timestamp: new Date() }]);
      handleCompleteInterview({ isAutomatic: true, reason: "Time limit reached." });
      return;
    }
    const timerId = setInterval(() => setTimeLeft(prevTime => (prevTime > 0 ? prevTime - 1 : 0)), 1000);
    return () => clearInterval(timerId);
  }, [isInterviewStarted, isInterviewTerminated, timeLeft]);

  const handleStartInterview = async () => {
    if (!interviewId || preCheck.camera !== 'ok') {
      alert(preCheck.message || "Cannot start the interview.");
      return;
    }
    setIsInterviewStarted(true);
    setIsLoading(true);
    try {
      const response = await apiCall('/interview/question', 'POST', { interviewId, user_message: "Hello, I'm ready to start the interview." });
      if (response.success) {
        setMessages([{ id: `ai-welcome`, content: response.data.response, sender: "ai", timestamp: new Date() }]);
        if (response.data.terminate) setIsInterviewTerminated(true);
      } else {
        throw new Error(response.message || "Failed to start the interview.");
      }
    } catch (error) {
      setMessages([{ id: `err-start`, content: `Error starting interview: ${error.message}`, sender: 'ai', isError: true, timestamp: new Date() }]);
      setIsInterviewTerminated(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBehaviorDataUpdate = (newBehaviorData) => {
    setBehaviorData(newBehaviorData);
    if (newBehaviorData.interview_compromised && !isInterviewTerminated && !isCompletingRef.current) {
      const termMsg = {
        id: `term-violation-${Date.now()}`,
        content: `Interview automatically terminated due to a potential integrity violation: Multiple faces were detected in the camera feed. The decision will be sent to your email.`,
        sender: 'ai', timestamp: new Date(), isTermination: true
      };
      setMessages(prev => [...prev, termMsg]);
      handleCompleteInterview({ isAutomatic: true, finalBehaviorData: newBehaviorData, reason: "Integrity violation: Multiple faces detected." });
    }
  };

  const handleStreamEnd = () => {
    if (isInterviewStarted && !isInterviewTerminated && !isCompletingRef.current) {
      apiCall('/interview/terminate', 'POST', { interviewId, reason: "Camera was turned off or disconnected." });
      setIsInterviewTerminated(true);
      setMessages(prev => [...prev, {
        id: `term-cam-off-${Date.now()}`,
        content: 'Camera was turned off or disconnected. The interview has been terminated.',
        sender: 'ai', isTermination: true, icon: VideoOff, timestamp: new Date()
      }]);
    }
  };

  const handleStreamFailure = () => {
    if (isInterviewStarted && !isInterviewTerminated && !isCompletingRef.current) {
      apiCall('/interview/terminate', 'POST', { interviewId, reason: "Behavior analysis stream disconnected." });
      setIsInterviewTerminated(true);
      setMessages(prev => [...prev, {
        id: `term-stream-fail-${Date.now()}`,
        content: 'Connection to the behavior analysis server was lost. The interview has been terminated.',
        sender: 'ai', isTermination: true, icon: WifiOff, timestamp: new Date()
      }]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() === "" || isInterviewTerminated || !interviewId) return;
    const userMessage = { id: Date.now().toString(), content: input, sender: "user", timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput("");
    setIsLoading(true);
    try {
      const response = await apiCall('/interview/question', 'POST', { interviewId, user_message: userInput });
      if (response.success) {
        const aiMessage = { id: `ai-${Date.now()}`, content: response.data.response, sender: "ai", timestamp: new Date() };
        setMessages(prev => [...prev, aiMessage]);
        if (response.data.terminate) setIsInterviewTerminated(true);
      } else {
        throw new Error(response.message || "An unknown API error occurred.");
      }
    } catch (error) {
      const errorMsg = { id: `err-${Date.now()}`, content: `API Error: ${error.message}. The interview cannot continue.`, sender: 'ai', isError: true, timestamp: new Date() };
      setMessages(prev => [...prev, errorMsg]);
      setIsInterviewTerminated(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteInterview = async (options = {}) => {
    const { isAutomatic = false, finalBehaviorData = null } = options;
    if (isCompletingRef.current) return;
    if (!isAutomatic && messages.filter(m => m.sender === 'user').length < 2) {
      alert('Please answer at least a few questions before completing.');
      return;
    }
    isCompletingRef.current = true;
    setIsLoading(true);
    setIsInterviewTerminated(true);
    try {
      const elapsedSeconds = INTERVIEW_DURATION_SECONDS - timeLeft;
      const dataForAssessment = finalBehaviorData || behaviorData;
      // The API will now handle email sending and not return the assessment
      const response = await apiCall('/interview/assess', 'POST', { interviewId, behavior_data: dataForAssessment, interview_duration: elapsedSeconds });
      if (response.success) {
        setMessages(prev => [...prev, {
          id: `assess-confirm-${Date.now()}`,
          content: "Thank you for completing the interview. Your assessment and final decision will be sent to your registered email address shortly.",
          sender: "ai",
          timestamp: new Date(),
          isAssessment: true 
        }]);
        localStorage.removeItem("interviewFlowAllowed");
      } else {
        throw new Error(response.message || "Failed to submit for assessment.");
      }
    } catch (error) {
      alert(`Failed to complete the interview: ${error.message}`);
      const errorMsg = { id: `err-assess-${Date.now()}`, content: `Failed to complete the interview: ${error.message}. Please contact support.`, sender: 'ai', isError: true, timestamp: new Date() };
      setMessages(prev => [...prev, errorMsg]);
      setIsInterviewTerminated(true);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };

  if (isPageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (isAllowed === false) return null;

  if (isAllowed === null) {
    return (
      <Loader />
    );
  }


  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-grow pt-10 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-md h-[665px] flex flex-col">
                <div className={`p-4 flex justify-between items-center rounded-t-xl ${isInterviewTerminated ? 'bg-red-600' : 'bg-purple-600'} text-white`}>
                  <div className="flex items-center">
                    {isInterviewTerminated ? <ClipboardCheck className="w-6 h-6 mr-2" /> : <Bot className="w-6 h-6 mr-2" />}
                    <h2 className="text-xl font-semibold">{isInterviewTerminated ? 'Interview Completed' : 'AI Interview'}</h2>
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto">
                  {!isInterviewStarted ? (
                    <InterviewCautions />
                  ) : (
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[80%] rounded-lg p-3 ${message.sender === "user" ? "bg-blue-600 text-white" : message.isTermination || message.isError ? "bg-red-50 border border-red-200 text-red-800" : message.isAssessment ? "bg-green-50 border border-green-200 text-green-800" : "bg-white border border-gray-200 text-gray-800"}`}>
                            <div className="flex items-start">
                              {message.sender === "ai" && (<Avatar className="h-8 w-8 mr-2"><AvatarImage src="/placeholder.svg" alt="AI" /><AvatarFallback className={`text-blue-600 ${message.isTermination ? 'bg-red-100' : 'bg-blue-100'}`}>AI</AvatarFallback></Avatar>)}
                              <div>
                                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                <p className="text-xs opacity-70 mt-1">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {isLoading && (
                        <div className="flex justify-start"><div className="max-w-[80%] rounded-lg p-3 bg-white border border-gray-200"><div className="flex items-center space-x-2"><Avatar className="h-8 w-8"><AvatarImage src="/placeholder.svg" alt="AI" /><AvatarFallback className="bg-blue-100 text-blue-600">AI</AvatarFallback></Avatar><div className="flex space-x-1"><div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "0s" }}></div><div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "0.2s" }}></div><div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "0.4s" }}></div></div></div></div></div>
                      )}
                      <div ref={messageEndRef} />
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl">
                  {!isInterviewStarted ? (
                    <div className="text-center">
                      <Button onClick={handleStartInterview} disabled={isLoading || !interviewId || preCheck.camera !== 'ok'} className="bg-blue-600 hover:bg-blue-700 text-white">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Start Interview
                      </Button>
                      {preCheck.camera !== 'ok' && (
                        <p className="text-xs text-red-500 mt-2 flex items-center justify-center gap-1">
                          <ShieldAlert className="h-3 w-3" /> {preCheck.message}
                        </p>
                      )}
                    </div>
                  ) : isInterviewTerminated ? (
                    <div className="text-center">
                      <p className="text-red-600 text-sm mb-2">Interview session has ended.</p>
                      <Button onClick={() => router.push('/')} className="bg-gray-600 hover:bg-gray-700 text-white">Go to Homepage</Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your response..." className="flex-grow" disabled={isLoading} />
                        <Button type="submit" disabled={isLoading || input.trim() === ""} className="bg-blue-600 hover:bg-blue-700 text-white"><Send className="h-5 w-5" /></Button>
                      </form>
                      {messages.filter(m => m.sender === 'user').length >= 3 && (
                        <div className="text-center pt-2">
                          <Button onClick={() => handleCompleteInterview()} disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white text-sm">Complete and get decision via Email</Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {isInterviewStarted && (
                <>
                  <CameraBox onBehaviorUpdate={handleBehaviorDataUpdate} isInterviewActive={!isInterviewTerminated} behaviorData={behaviorData} onStreamEnd={handleStreamEnd} onStreamFailure={handleStreamFailure} />
                  <div className="bg-white rounded-xl shadow-md p-4">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center"><Timer className="w-5 h-5 mr-2 text-purple-600" />Time Remaining</h3>
                    <div className={`text-center text-4xl font-mono ${timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-purple-700'}`}>{formatTime(timeLeft)}</div>
                  </div>
                  <div className="bg-white rounded-xl shadow-md p-4">
                    <h3 className="font-semibold text-gray-800 mb-3">Interview Status</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span>Face Detection Rate:</span><span className={behaviorData.face_detection_rate > 70 ? 'text-green-600' : 'text-red-600'}>{behaviorData.face_detection_rate.toFixed(1)}%</span></div>
                      <div className="flex justify-between"><span>Professionalism:</span><span className={behaviorData.professionalism_score > 70 ? 'text-green-600' : 'text-yellow-600'}>{behaviorData.professionalism_score.toFixed(1)}%</span></div>
                      <div className="flex justify-between"><span>Reliability:</span><span>{behaviorData.data_reliability}</span></div>
                      <div className="flex justify-between"><span>Status:</span><span className={isInterviewTerminated ? 'text-red-600' : 'text-green-600'}>{isInterviewTerminated ? 'Ended' : behaviorData.interview_status}</span></div>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInterviewPage;