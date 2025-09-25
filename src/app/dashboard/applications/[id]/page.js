"use client"

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
    Calendar,
    User,
    Building,
    FileText,
    ArrowLeft,
    CheckCircle,
    XCircle,
    Clock,
    MessageSquare,
    Briefcase,
    MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "react-hot-toast";
import { fetchApplicationDetails, updateApplicationStatus } from "@/actions/applicationsActions";
import { capitalize, formatContent } from "@/lib/utils";
import Loader from "@/components/Loader";
import { formatPhoneNumberIntl } from "react-phone-number-input";



// Mock application data - in real app, you'd fetch this from an API
const mockApplication = {
    id: "app-123",
    status: "IN_REVIEW",
    createdAt: "2023-08-15T10:30:00",
    updatedAt: "2023-09-01T14:45:00",
    resume: "/resume.pdf",
    coverLetter: "/cover-letter.pdf",
    notes: "Candidate has strong React skills and 3 years of experience in frontend development.",
    applicant: {
        id: "user-456",
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "+1 (555) 123-4567",
        avatar: "https://github.com/shadcn.png",
        location: "New York, USA",
        experience: "3 years",
        skills: ["React", "JavaScript", "TypeScript", "Node.js", "CSS", "HTML"]
    },
    job: {
        id: "job-789",
        title: "Senior Frontend Developer",
        company: "TechCorp Inc.",
        location: "New York, USA",
        type: "Full-time",
        salary: "$120,000 - $150,000",
        description: `
        -We are looking for a Senior Frontend Developer to join our team
        -Developer should be master at Frontend
        `,
        requirements: `
            -5+ years of experience with React
            -Strong knowledge of JavaScript and TypeScript
            -Experience with modern frontend tools`
        ,
        postedAt: "2023-07-15"
    },
    interviews: [
        {
            id: "int-1",
            type: "Phone Screening",
            date: "2023-08-20T10:00:00",
            duration: "30 minutes",
            interviewer: "Jane Smith",
            status: "completed",
            feedback: "Candidate has good communication skills and technical knowledge."
        },
        {
            id: "int-2",
            type: "Technical Interview",
            date: "2023-08-25T14:00:00",
            duration: "1 hour",
            interviewer: "Mike Johnson",
            status: "scheduled"
        }
    ]
};

const statusColors = {
    "PENDING": "bg-yellow-100 text-yellow-800",
    "IN_REVIEW": "bg-blue-100 text-blue-800",
    "INTERVIEW": "bg-purple-100 text-purple-800",
    "ACCEPTED": "bg-green-100 text-green-800",
    "REJECTED": "bg-red-100 text-red-800"
};

const statusLabels = {
    "PENDING": "Pending",
    "IN_REVIEW": "In Review",
    "INTERVIEW": "Interview",
    "ACCEPTED": "Accepted",
    "REJECTED": "Rejected"
};

const ApplicationDetail = ({ params }) => {

    const { id } = use(params);
    const [application, setApplication] = useState();
    const [status, setStatus] = useState();
    const [feedback, setFeedback] = useState("");
    const [dataLoaded, setDataLoaded] = useState(false);


    useEffect(() => {

        const fetchApplication = async () => {
            try {

                const res = await fetchApplicationDetails(id);
                if (res?.success) {
                    const fetchedApplication = res?.data;
                    const formattedData = formatAppliacation(fetchedApplication);
                    console.log(formattedData);

                    setApplication(formattedData)
                    setStatus(formattedData?.status);
                    setDataLoaded(true);
                }
            } catch (error) {
                toast.error("Error occured while fetching Data.", { position: "bottom-right" })
                console.error(error);
            }

        }
        if (id) {
            fetchApplication();
        }

    }, [id]);


    const formatAppliacation = (fetchedApplication) => {
        const formattedApplication = {
            id: fetchedApplication.id || "",
            status: fetchedApplication.status || "",
            createdAt: fetchedApplication.createdAt || "",
            updatedAt: fetchedApplication.updatedAt || "",
            resume: fetchedApplication?.createdByRole === "CANDIDATE" ? fetchedApplication?.user?.profile?.resumeUrl : fetchedApplication?.resumeUrl || "",
            coverLetter: fetchedApplication.coverLetter || "",
            // notes: "Candidate has strong React skills and 3 years of experience in frontend development.",
            applicant: {
                id: fetchedApplication?.user.id || "",
                name: fetchedApplication?.user.name || "",
                email: fetchedApplication?.user.email || "",
                phone: fetchedApplication?.user?.profile?.phone || "",
                // avatar: "https://github.com/shadcn.png",
                location: fetchedApplication?.user?.profile?.location || "",
                // experience: "3 years",
                skills: fetchedApplication?.user?.profile?.skills?.map(skill => skill?.name) || []
            },
            job: {
                id: fetchedApplication.job.id || "",
                title: fetchedApplication.job.title || "",
                company: fetchedApplication.job.organizationName || "",
                location: fetchedApplication.job.location || "",
                type: fetchedApplication.job.type || "",
                salary: `$${fetchedApplication.job.salaryMin} - $${fetchedApplication.job.salaryMax}` || "",
                description: fetchedApplication.job.description || "",
                requirements: fetchedApplication.job.requirements || "",
                postedAt: fetchedApplication.job.createdAt || ""
            },
            interview: {
                id: fetchedApplication.interview?.id || "",
                feedback: fetchedApplication.interview?.feedback || ""
            }
        }

        return formattedApplication
    }


    const handleStatusChange = async (newStatus, applicationId) => {

        try {

            const res = await updateApplicationStatus(newStatus, applicationId, application?.applicant?.name, application?.applicant?.email, application?.job?.title);
            if (res?.success === true) {
                toast.success(`Status updated to ${capitalize(res?.data?.status)} and an email has been sent.`, { position: "bottom-right" });
                setStatus(res?.data?.status);
            }

        } catch (error) {
            console.error(error);
            toast.error(res?.message, { position: "bottom-right" });
        }
    };


    const handleFeedbackSubmit = () => {
        if (feedback.trim()) {
            // toast({
            //     title: "Feedback submitted",
            //     description: "Your feedback has been saved successfully.",
            // });
            setFeedback("");
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatDateTime = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Show loading state while data is being fetched
    if (!dataLoaded) {
        return (
            <Loader />
        );
    }

    return (
        <div className="container mx-auto py-6 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard/applications">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Application Details</h1>
                        <p className="text-muted-foreground">
                            Application #{application.id} • Submitted on {formatDate(application.createdAt)}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <Select value={status} onValueChange={(newStatus) => handleStatusChange(newStatus, application?.id)}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Change status" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(statusLabels).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="applicant">Applicant</TabsTrigger>
                            <TabsTrigger value="interviews">Interview</TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="space-y-4 pt-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Briefcase className="h-5 w-5" />
                                        Job Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h3 className="text-lg font-semibold">{application.job.title}</h3>
                                        <p className="text-muted-foreground">{application.job.company}</p>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        <Badge variant="outline" className="flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />
                                            {application.job.location}
                                        </Badge>
                                        <Badge variant="outline" className="flex items-center gap-1">
                                            <Briefcase className="h-3 w-3" />
                                            {application.job.type}
                                        </Badge>
                                        <Badge variant="outline" className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            Posted {formatDate(application.job.postedAt)}
                                        </Badge>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-2">Job Description</h4>
                                        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                                            {formatContent(application.job.description)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-2">Requirements</h4>
                                        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                                            {formatContent(application.job.requirements)}
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Application Documents
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between p-3 border rounded-md">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-blue-500" />
                                            <div>
                                                <p className="font-medium">Resume</p>
                                                <p className="text-sm text-muted-foreground">PDF • Uploaded </p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={application?.resume} target="_blank" rel="noopener noreferrer">View</a>
                                        </Button>
                                    </div>
                                    {/* <div className="flex items-center justify-between p-3 border rounded-md">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-blue-500" />
                                            <div>
                                                <p className="font-medium">Cover Letter</p>
                                                <p className="text-sm text-muted-foreground">PDF • Uploaded on {formatDate(application.createdAt)}</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={application.coverLetter} target="_blank" rel="noopener noreferrer">View</a>
                                        </Button>
                                    </div> */}
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="applicant" className="space-y-4 pt-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Applicant Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-16 w-16">
                                            <AvatarImage src={application.applicant.avatar} alt={application.applicant.name} />
                                            <AvatarFallback>{application.applicant.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h3 className="text-xl font-semibold">{application.applicant.name}</h3>
                                            <p className="text-muted-foreground">{application.applicant.location}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium">Email</p>
                                            <p className="text-sm text-muted-foreground">{application.applicant.email}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium">Phone</p>
                                            <p className="text-sm text-muted-foreground">{formatPhoneNumberIntl(application.applicant.phone)}</p>
                                        </div>
                                        {/* <div className="space-y-1">
                                            <p className="text-sm font-medium">Experience</p>
                                            <p className="text-sm text-muted-foreground">{application.applicant.experience}</p>
                                        </div> */}
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium mb-2">Skills</p>
                                        <div className="flex flex-wrap gap-2">
                                            {application.applicant.skills.map((skill, index) => (
                                                <Badge key={index} variant="secondary">{skill}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* <Card>
                                <CardHeader>
                                    <CardTitle>Feedback</CardTitle>
                                    <CardDescription>
                                        Add your feedback about this applicant
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Textarea
                                        placeholder="Enter your feedback here..."
                                        className="min-h-32"
                                        value={feedback}
                                        onChange={(e) => setFeedback(e.target.value)}
                                    />
                                </CardContent>
                                <CardFooter className="flex justify-end">
                                    <Button onClick={handleFeedbackSubmit}>Submit Feedback</Button>
                                </CardFooter>
                            </Card> */}
                        </TabsContent>

                        <TabsContent value="interviews" className="space-y-4 pt-4">
                            <Card>
                                <CardContent className="space-y-4 pt-4">
                                    {application.interview?.feedback ? <pre className="font-sans text-base  whitespace-pre-wrap break-words">
                                        {application.interview?.feedback}
                                    </pre> : <p>No feedback available </p>}
                                    
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Application Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">Submitted</p>
                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {formatDateTime(application.createdAt)}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">Under Review</p>
                                    {status === "IN_REVIEW" || status === "INTERVIEW" || status === "ACCEPTED" || status === "REJECTED" ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : (
                                        <Clock className="h-5 w-5 text-orange-500" />
                                    )}
                                </div>
                                {(status === "IN_REVIEW" || status === "INTERVIEW" || status === "ACCEPTED" || status === "REJECTED") && (
                                    <p className="text-xs text-muted-foreground">
                                        {formatDateTime(application.updatedAt)}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">Interview</p>
                                    {status === "INTERVIEW" || status === "ACCEPTED" || status === "REJECTED" ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : (
                                        <Clock className="h-5 w-5 text-gray-300" />
                                    )}
                                </div>
                                {/* {(status === "INTERVIEW" || status === "ACCEPTED" || status === "REJECTED") && (
                                    <p className="text-xs text-muted-foreground">
                                        {application.interviews.some(i => i.status === "completed")
                                            ? formatDateTime(application.interviews.find(i => i.status === "completed")?.date || "")
                                            : "Scheduled"}
                                    </p>
                                )} */}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">Decision</p>
                                    {status === "ACCEPTED" ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : status === "REJECTED" ? (
                                        <XCircle className="h-5 w-5 text-red-500" />
                                    ) : (
                                        <Clock className="h-5 w-5 text-gray-300" />
                                    )}
                                </div>
                                {(status === "ACCEPTED" || status === "REJECTED") && (
                                    <p className="text-xs text-muted-foreground">
                                        {formatDateTime(application.updatedAt)}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button className="w-full">Schedule Interview</Button>
                            <Button variant="outline" className="w-full">Send Message</Button>
                            <Button variant="outline" className="w-full text-red-500 hover:text-red-600 hover:bg-red-50">
                                Reject Application
                            </Button>
                        </CardContent>
                    </Card> */}
                </div>
            </div>
        </div>
    );
};

export default ApplicationDetail;