"use client"

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, Briefcase, MapPin, Clock, Building, DollarSign, GraduationCap, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";
import { getSingleJobDetails } from "@/actions/jobActions";
import { capitalize, formatContent } from "@/lib/utils";
import Loader from "@/components/Loader";
import { handleCandidateApplicationSubmission } from "@/actions/applicationsActions";

// Job data - in a real app, this would come from an API
const jobsData = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "InterviewPro",
    location: "San Francisco, CA",
    type: "Full-time",
    category: "Engineering",
    experience: "3-5 years",
    salary: "$120,000 - $150,000",
    posted: "2 days ago",
    description: "We're looking for a Senior Frontend Developer to join our growing team. You'll be responsible for building exceptional user experiences and working closely with our design and product teams.",
    requirements: [
      "3+ years of experience with React, TypeScript, and modern JavaScript",
      "Strong understanding of web standards and accessibility",
      "Experience with responsive design and cross-browser compatibility",
      "Excellent problem-solving and communication skills",
      "Bachelor's degree in Computer Science or related field (or equivalent experience)",
    ],
    responsibilities: [
      "Build and maintain responsive web applications using React",
      "Work closely with designers to implement UI/UX designs",
      "Collaborate with backend developers on API integration",
      "Optimize applications for maximum speed and scalability",
      "Stay up-to-date with emerging trends and technologies",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
    ],
    featured: true,
  },
  {
    id: 2,
    title: "Product Manager",
    company: "InterviewPro",
    location: "New York, NY",
    type: "Full-time",
    category: "Product",
    experience: "5+ years",
    salary: "$130,000 - $160,000",
    posted: "1 week ago",
    description: "Join our product team to help shape the future of interview technology. You'll be driving product strategy and working closely with engineering, design, and marketing teams.",
    requirements: [
      "5+ years of product management experience",
      "Proven track record of shipping successful products",
      "Strong analytical and problem-solving skills",
      "Excellent written and verbal communication",
      "Experience with agile development methodologies",
    ],
    responsibilities: [
      "Define and prioritize product features and requirements",
      "Create product roadmaps and strategy",
      "Work with cross-functional teams to deliver high-quality products",
      "Analyze market trends and competitor offerings",
      "Gather and incorporate user feedback",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
    ],
    featured: true,
  },
  {
    id: 3,
    title: "UX/UI Designer",
    company: "InterviewPro",
    location: "Remote",
    type: "Full-time",
    category: "Design",
    experience: "2-4 years",
    salary: "$90,000 - $120,000",
    posted: "3 days ago",
    description: "We're seeking a talented designer to create exceptional user experiences for our interview platform. You'll be responsible for designing intuitive interfaces and working closely with our product and engineering teams.",
    requirements: [
      "2-4 years of experience in UX/UI design",
      "Proficiency with design tools (Figma, Sketch, etc.)",
      "Strong portfolio demonstrating user-centered design process",
      "Experience with responsive web design",
      "Knowledge of accessibility standards",
    ],
    responsibilities: [
      "Create wireframes, prototypes, and high-fidelity designs",
      "Conduct user research and usability testing",
      "Collaborate with product and engineering teams",
      "Develop and maintain design systems",
      "Advocate for user needs throughout the product development process",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "100% remote work",
      "Professional development budget",
    ],
    featured: false,
  },
  {
    id: 4,
    title: "Backend Engineer",
    company: "InterviewPro",
    location: "Austin, TX",
    type: "Full-time",
    category: "Engineering",
    experience: "3-6 years",
    salary: "$125,000 - $155,000",
    posted: "5 days ago",
    description: "Help us build scalable backend systems and APIs for our growing interview platform. You'll be working on challenging technical problems and collaborating with our product and frontend teams.",
    requirements: [
      "3-6 years of experience in backend development",
      "Proficiency in Node.js, Python, or similar languages",
      "Experience with database design and optimization",
      "Knowledge of RESTful APIs and microservices",
      "Understanding of cloud infrastructure (AWS, GCP, etc.)",
    ],
    responsibilities: [
      "Design and implement scalable backend services",
      "Build and maintain RESTful APIs",
      "Optimize database performance and queries",
      "Collaborate with frontend developers on API integration",
      "Implement security best practices",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
    ],
    featured: false,
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "InterviewPro",
    location: "Chicago, IL",
    type: "Full-time",
    category: "Engineering",
    experience: "4+ years",
    salary: "$130,000 - $160,000",
    posted: "1 day ago",
    description: "Join our DevOps team to build and maintain our cloud infrastructure. You'll be responsible for ensuring our systems are scalable, reliable, and secure.",
    requirements: [
      "4+ years of experience in DevOps or Site Reliability Engineering",
      "Experience with cloud platforms (AWS, GCP, etc.)",
      "Knowledge of containerization (Docker, Kubernetes)",
      "Proficiency with CI/CD pipelines",
      "Understanding of infrastructure as code (Terraform, CloudFormation)",
    ],
    responsibilities: [
      "Design and implement cloud infrastructure",
      "Automate deployment and scaling processes",
      "Monitor system performance and reliability",
      "Troubleshoot and resolve infrastructure issues",
      "Implement security best practices",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
    ],
    featured: false,
  },
  {
    id: 6,
    title: "Marketing Specialist",
    company: "InterviewPro",
    location: "Remote",
    type: "Part-time",
    category: "Marketing",
    experience: "2-3 years",
    salary: "$70,000 - $90,000",
    posted: "2 weeks ago",
    description: "Help us spread the word about our innovative interview platform. You'll be responsible for creating and executing marketing campaigns to drive user acquisition and engagement.",
    requirements: [
      "2-3 years of experience in digital marketing",
      "Strong understanding of social media platforms",
      "Experience with content creation and email marketing",
      "Data-driven approach to marketing",
      "Excellent written and verbal communication skills",
    ],
    responsibilities: [
      "Create and execute digital marketing campaigns",
      "Manage social media presence and content calendar",
      "Write engaging copy for website, emails, and social media",
      "Analyze marketing performance and optimize campaigns",
      "Collaborate with product and sales teams",
    ],
    benefits: [
      "Competitive hourly rate",
      "Flexible work schedule",
      "100% remote work",
      "Professional development opportunities",
      "Potential for full-time employment",
    ],
    featured: false,
  },
  {
    id: 7,
    title: "Customer Success Manager",
    company: "InterviewPro",
    location: "Boston, MA",
    type: "Full-time",
    category: "Customer Support",
    experience: "3+ years",
    salary: "$80,000 - $100,000",
    posted: "4 days ago",
    description: "Work directly with our customers to ensure they get the most value from our platform. You'll be responsible for onboarding, training, and supporting our enterprise clients.",
    requirements: [
      "3+ years of experience in customer success or account management",
      "Strong interpersonal and communication skills",
      "Problem-solving mindset",
      "Experience with CRM software",
      "Bachelor's degree in Business or related field",
    ],
    responsibilities: [
      "Onboard and train new enterprise customers",
      "Develop and maintain strong customer relationships",
      "Identify upsell opportunities and drive renewals",
      "Collect and share customer feedback with product team",
      "Create customer success materials and resources",
    ],
    benefits: [
      "Competitive salary and commission structure",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
    ],
    featured: false,
  },
  {
    id: 8,
    title: "Data Scientist",
    company: "InterviewPro",
    location: "Seattle, WA",
    type: "Full-time",
    category: "Data",
    experience: "5+ years",
    salary: "$140,000 - $170,000",
    posted: "3 days ago",
    description: "Use data to help us improve our interview recommendations and analytics. You'll be working on machine learning models to predict candidate success and provide insights to our customers.",
    requirements: [
      "5+ years of experience in data science or related field",
      "Strong background in machine learning and statistics",
      "Proficiency in Python, R, or similar languages",
      "Experience with data visualization tools",
      "PhD or Master's degree in Computer Science, Statistics, or related field",
    ],
    responsibilities: [
      "Develop and improve machine learning models",
      "Analyze large datasets to extract insights",
      "Create data visualizations and reports",
      "Collaborate with product and engineering teams",
      "Stay current with advances in machine learning and AI",
    ],
    benefits: [
      "Competitive salary and equity package",
      "Health, dental, and vision insurance",
      "401(k) matching",
      "Unlimited PTO",
      "Remote work flexibility",
      "Professional development budget",
      "Conference attendance stipend",
    ],
    featured: true,
  },
];


const JobDetail = ({ params }) => {

  const { id } = use(params);
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const [dataLoaded, setDataLoaded] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {

    const fetchJob = async () => {
      const res = await getSingleJobDetails(id);
      if (res.success) {
        const formattedData = formatJobData(res.data)
        setJob(formattedData);
        setDataLoaded(true);
      }
    };

    if (id) {
      fetchJob();
    }

  }, [id]);

  const formatJobData = (jobData) => {
    return {
      id: jobData?.id,
      title: jobData?.title,
      company: jobData?.organizationName,
      location: jobData?.location,
      type: jobData?.type,
      category: jobData?.category,
      experience: jobData?.experienceLevel,
      salary: `$${jobData?.salaryMin} - $${jobData?.salaryMax}`,
      posted: new Date(jobData?.createdAt).toLocaleDateString(),
      description: jobData?.description,
      requirements: jobData?.requirements,
      benefits: jobData?.benefits,
    }
  }

  const handleApply = async () => {
    // e.preventDefault();
    setIsApplying(true)
    try {
      const res = await handleCandidateApplicationSubmission(job?.id);

      if (res.success) {
        toast.success(res?.message, { position: "bottom-right" })
      } else {
        toast.error(res?.message, { position: "bottom-right" })

      }
    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" })
    } finally {
      setIsApplying(false)
    }

  };



  const handleShareJob = () => {
    if (navigator.share) {
      navigator.share({
        title: `${job?.title} at ${job?.company}`,
        text: `Check out this job: ${job?.title} at ${job?.company}`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      // Fallback for browsers that don't support navigator.share
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied to clipboard",
        description: "You can now share this job with others",
      });
    }
  };

  // if (loading) {
  //   return (
  //     <>
  //       <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
  //         <div className="animate-pulse text-center">
  //           <p className="text-gray-600">Loading job details...</p>
  //         </div>
  //       </div>
  //     </>
  //   );
  // }

  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }

  if (!job) {
    return (
      <>
        <div className="min-h-screen bg-gray-50 pt-16 flex flex-col items-center justify-center px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Job Not Found</h1>
          <p className="text-gray-600 mb-8">The job you are looking for does not exist or has been removed.</p>
          <Button asChild>
            <Link href="/jobs">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Back Navigation */}
          <div className="mb-8">
            <Button variant="outline" asChild>
              <Link href="/jobs">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Jobs
              </Link>
            </Button>
          </div>

          {/* Job Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
              <div>
                <div className="flex items-center flex-wrap gap-2">
                  <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                  {job.featured && (
                    <Badge className="bg-blue-600 text-white">Featured</Badge>
                  )}
                </div>
                <p className="text-blue-600 font-medium mt-2">{job.company}</p>
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="flex items-center text-gray-600">
                    <MapPin className="mr-1 h-4 w-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Briefcase className="mr-1 h-4 w-4" />
                    <span>{job.type}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="mr-1 h-4 w-4" />
                    <span>Posted {job.posted}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge variant="outline" className="mr-2">{job.category}</Badge>
                  <Badge variant="outline" className="mr-2">{capitalize(job.experience)}</Badge>
                  <Badge variant="outline">{job.salary}</Badge>
                </div>
              </div>
              {userRole === "CANDIDATE" && <div className="flex gap-2">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleApply} disabled={isApplying}>
                  {isApplying ? "Applying" : "Easy Apply"}
                </Button>
                {/* <Dialog>
                  <DialogTrigger asChild>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Apply for {job.title}</DialogTitle>
                      <DialogDescription>
                        Fill out the form below to apply for this position.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleApply}>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input id="name" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" type="email" required />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input id="phone" type="tel" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="resume">Resume</Label>
                          <Input
                            id="resume"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            required
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setResumeFile(e.target.files[0]);
                              }
                            }}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="coverletter">Cover Letter (Optional)</Label>
                          <Textarea id="coverletter" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                          Submit Application
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog> */}
                <Button variant="outline" onClick={handleShareJob}>
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
              }



            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
                  <ul className="list-disc pl-5 mb-6 space-y-2 text-gray-700">
                    {formatContent(job?.description)}
                  </ul>

                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                  <ul className="list-disc pl-5 mb-6 space-y-2 text-gray-700">
                    {formatContent(job?.requirements)}
                  </ul>

                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
                  <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    {formatContent(job?.benefits)}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Overview</h2>
                  <div className="space-y-4">
                    <div className="flex items-start">
                      <Building className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Company</p>
                        <p className="text-gray-900 font-medium">{job.company}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPin className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="text-gray-900 font-medium">{job.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Briefcase className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Job Type</p>
                        <p className="text-gray-900 font-medium">{job.type}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <DollarSign className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Salary Range</p>
                        <p className="text-gray-900 font-medium">{job.salary}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <GraduationCap className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Experience</p>
                        <p className="text-gray-900 font-medium">{capitalize(job.experience)}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Clock className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Posted</p>
                        <p className="text-gray-900 font-medium">{job.posted}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobDetail;
