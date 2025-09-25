// "use client"

// import { use, useEffect, useState } from "react";
// // import {  Link, useNavigate } from "react-router-dom";
// import Link from "next/link";

// import { 
//   Card, 
//   CardContent, 
//   CardDescription, 
//   CardFooter, 
//   CardHeader, 
//   CardTitle 
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { 
//   Table, 
//   TableBody, 
//   TableCell, 
//   TableHead, 
//   TableHeader, 
//   TableRow 
// } from "@/components/ui/table";
// import { 
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { 
//   ArrowLeft, 
//   MapPin, 
//   Building, 
//   Briefcase, 
//   Clock, 
//   Users, 
//   Calendar, 
//   DollarSign, 
//   Eye, 
//   Edit, 
//   Trash2, 
//   ExternalLink
// } from "lucide-react";
// import { toast } from "sonner";
// import { fetchOrganizationJobDetails } from "@/actions/organizationActions";

// // Sample data for jobs (this would be fetched from API)
// const jobs = [
//   {
//     id: "1",
//     title: "Senior Software Engineer",
//     organization: {
//       id: "1",
//       name: "TechCorp",
//       logo: "https://ui-avatars.com/api/?name=TechCorp&background=0D8ABC&color=fff",
//     },
//     location: "New York, NY",
//     type: "Full-time",
//     experienceLevel: "Senior",
//     category: "Engineering",
//     applications: 24,
//     status: "active",
//     postedDate: "2023-04-10",
//     salary: {
//       min: 120000,
//       max: 150000,
//       currency: "USD",
//     },
//     description: `
// We are looking for a Senior Software Engineer to join our growing team. You will be responsible for designing, developing, and maintaining high-performance, reliable, and reusable software components.

// As a Senior Software Engineer, you will work closely with product managers, designers, and other engineers to build new features and improve existing ones. You'll also mentor junior engineers and contribute to technical discussions and architecture decisions.
//     `,
//     requirements: `
// - 5+ years of professional software development experience
// - Strong proficiency in JavaScript/TypeScript and React
// - Experience with modern frontend development practices and tools
// - Knowledge of backend technologies and API design
// - Excellent problem-solving skills and attention to detail
// - Strong communication and collaboration skills
// - Bachelor's degree in Computer Science or related field (or equivalent experience)
//     `,
//     benefits: `
// - Competitive salary and equity package
// - Comprehensive health, dental, and vision insurance
// - 401(k) with company match
// - Flexible work schedule and remote options
// - Professional development budget
// - Regular team events and offsites
// - Modern equipment and tools
//     `,
//     applicants: [
//       {
//         id: "a1",
//         name: "Sarah Johnson",
//         role: "Frontend Developer",
//         appliedDate: "2023-04-15",
//         status: "screening",
//         avatar: "https://randomuser.me/api/portraits/women/44.jpg",
//       },
//       {
//         id: "a2",
//         name: "Michael Chen",
//         role: "Full Stack Engineer",
//         appliedDate: "2023-04-14",
//         status: "interview",
//         avatar: "https://randomuser.me/api/portraits/men/32.jpg",
//       },
//       {
//         id: "a3",
//         name: "Emily Rodriguez",
//         role: "Senior Developer",
//         appliedDate: "2023-04-18",
//         status: "applied",
//         avatar: "https://randomuser.me/api/portraits/women/67.jpg",
//       },
//       {
//         id: "a4",
//         name: "David Kim",
//         role: "Software Engineer",
//         appliedDate: "2023-04-10",
//         status: "rejected",
//         avatar: "https://randomuser.me/api/portraits/men/85.jpg",
//       },
//     ],
//   },
//   // Additional job entries would be here
// ];

// const statusMap = {
//   applied: { label: "Applied", variant: "secondary" },
//   screening: { label: "Screening", variant: "default" },
//   interview: { label: "Interview", variant: "default" },
//   offer: { label: "Offer", variant: "success" },
//   hired: { label: "Hired", variant: "success" },
//   rejected: { label: "Rejected", variant: "destructive" },
// };

// const JobDetail = ({params}) => {
//   const { id } = use(params);

//   const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

//   // useEffect(()=> {
//   //   const fetchSpecificJobDetails = async () => {
//   //     const data = await fetchOrganizationJobDetails(id);
//   //     console.log(data?.job);
//   //   }

//   //   fetchSpecificJobDetails();
//   // },[])

//   // Find the job based on the id parameter
//   const job = jobs.find(job => job.id === id);

//   if (!job) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
//         <h2 className="text-2xl font-bold">Job Not Found</h2>
//         <p>The job you're looking for doesn't exist or has been removed.</p>
//         <Button asChild>
//           <Link href="/dashboard/jobs">Back to Jobs</Link>
//         </Button>
//       </div>
//     );
//   }

//   const handleDeleteJob = () => {
//     // Simulate delete operation
//     setTimeout(() => {
//       toast({
//         title: "Job deleted",
//         description: `${job.title} has been removed.`,
//       });
//       // navigate("/dashboard/jobs");
//     }, 1000);
//   };

//   // Format content with line breaks and bullet points
//   const formatContent = (text) => {
//     return text.split('\n').map((line, i) => {
//       if (line.trim().startsWith('-')) {
//         return (
//           <li key={i} className="ml-4">
//             {line.trim().substring(1).trim()}
//           </li>
//         );
//       }
//       return line.trim() ? <p key={i} className="mb-2">{line}</p> : <br key={i} />;
//     });
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col space-y-2">
//         <Button 
//           variant="ghost" 
//           className="w-fit p-0 mb-2"
//           // onClick={() => navigate("/dashboard/jobs")}
//         >
//           <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
//         </Button>
//       </div>

//       <div className="flex flex-col md:flex-row gap-6 items-start">
//         <div className="w-full md:w-2/3 space-y-6">
//           <Card>
//             <CardHeader className="flex flex-row gap-4 items-start">
//               <div className="space-y-1 flex-1">
//                 <div className="flex items-center justify-between">
//                   <CardTitle className="text-2xl">{job.title}</CardTitle>
//                   <Badge
//                     variant={jobStatus === "active" ? "success" : "secondary"}
//                     className="capitalize"
//                   >
//                     {jobStatus}
//                   </Badge>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-gray-500">
//                   <div className="flex items-center">
//                     <Building className="mr-1 h-4 w-4" />
//                     <Link href={`/dashboard/organizations/${job.organization.id}`} className="hover:text-blue-600">
//                       {job.organization.name}
//                     </Link>
//                   </div>
//                   <div className="flex items-center">
//                     <MapPin className="mr-1 h-4 w-4" />
//                     {job.location}
//                   </div>
//                   <div className="flex items-center">
//                     <Briefcase className="mr-1 h-4 w-4" />
//                     {job.type}
//                   </div>
//                   <div className="flex items-center">
//                     <Users className="mr-1 h-4 w-4" />
//                     {job.experienceLevel}
//                   </div>
//                   <div className="flex items-center">
//                     <Calendar className="mr-1 h-4 w-4" />
//                     Posted on {new Date(job.postedDate).toLocaleDateString()}
//                   </div>
//                   {job.salary && (
//                     <div className="flex items-center">
//                       <DollarSign className="mr-1 h-4 w-4" />
//                       {job.salary.min.toLocaleString()} - {job.salary.max.toLocaleString()} {job.salary.currency}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <Tabs defaultValue="description" className="space-y-6">
//                 <TabsList className="w-full grid grid-cols-3">
//                   <TabsTrigger value="description">Description</TabsTrigger>
//                   <TabsTrigger value="requirements">Requirements</TabsTrigger>
//                   <TabsTrigger value="benefits">Benefits</TabsTrigger>
//                 </TabsList>

//                 <TabsContent value="description" className="space-y-4">
//                   <div>
//                     <div className="prose max-w-none dark:prose-invert">
//                       {formatContent(job.description)}
//                     </div>
//                   </div>
//                 </TabsContent>

//                 <TabsContent value="requirements" className="space-y-4">
//                   <div>
//                     <div className="prose max-w-none dark:prose-invert">
//                       <ul className="space-y-2 list-disc pl-5">
//                         {formatContent(job.requirements)}
//                       </ul>
//                     </div>
//                   </div>
//                 </TabsContent>

//                 <TabsContent value="benefits" className="space-y-4">
//                   <div>
//                     <div className="prose max-w-none dark:prose-invert">
//                       <ul className="space-y-2 list-disc pl-5">
//                         {formatContent(job.benefits)}
//                       </ul>
//                     </div>
//                   </div>
//                 </TabsContent>
//               </Tabs>
//             </CardContent>
//             <CardFooter className="border-t flex justify-between pt-6">
//               <Button variant="outline" asChild>
//                 <Link href={`/jobs/${job.id}`} target="_blank">
//                   <ExternalLink className="mr-2 h-4 w-4" />
//                   View Public Listing
//                 </Link>
//               </Button>
//               <div className="flex gap-2">
//                 <Button variant="outline" asChild>
//                   <Link href={`/dashboard/jobs/${job.id}/edit`}>
//                     <Edit className="mr-2 h-4 w-4" />
//                     Edit Job
//                   </Link>
//                 </Button>
//                 <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
//                   <DialogTrigger asChild>
//                     <Button variant="destructive">
//                       <Trash2 className="mr-2 h-4 w-4" />
//                       Delete Job
//                     </Button>
//                   </DialogTrigger>
//                   <DialogContent>
//                     <DialogHeader>
//                       <DialogTitle>Are you sure?</DialogTitle>
//                       <DialogDescription>
//                         This action cannot be undone. This will permanently delete the
//                         job listing "{job.title}" and all associated data.
//                       </DialogDescription>
//                     </DialogHeader>
//                     <DialogFooter>
//                       <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
//                         Cancel
//                       </Button>
//                       <Button variant="destructive" onClick={handleDeleteJob}>
//                         Delete Job
//                       </Button>
//                     </DialogFooter>
//                   </DialogContent>
//                 </Dialog>
//               </div>
//             </CardFooter>
//           </Card>

//           <Card>
//             <CardHeader>
//               <CardTitle>Applicants ({job.applicants.length})</CardTitle>
//               <CardDescription>
//                 Candidates who have applied for this position
//               </CardDescription>
//             </CardHeader>
//             <CardContent>
//               {job.applicants.length === 0 ? (
//                 <div className="text-center py-8">
//                   <Users className="h-12 w-12 mx-auto text-gray-400 mb-3" />
//                   <h3 className="text-lg font-medium">No applicants yet</h3>
//                   <p className="text-sm text-gray-500 mt-1">
//                     There are no applicants for this job listing yet.
//                   </p>
//                 </div>
//               ) : (
//                 <div className="rounded-md border">
//                   <Table>
//                     <TableHeader>
//                       <TableRow>
//                         <TableHead>Candidate</TableHead>
//                         <TableHead>Applied On</TableHead>
//                         <TableHead className="text-center">Status</TableHead>
//                         <TableHead className="text-right">Actions</TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       {job.applicants.map((applicant) => (
//                         <TableRow key={applicant.id}>
//                           <TableCell>
//                             <div className="flex items-center gap-3">
//                               <Avatar className="h-8 w-8">
//                                 <AvatarImage src={applicant.avatar} alt={applicant.name} />
//                                 <AvatarFallback>
//                                   {applicant.name.split(" ").map((n) => n[0]).join("")}
//                                 </AvatarFallback>
//                               </Avatar>
//                               <div className="flex flex-col">
//                                 <span className="font-medium">{applicant.name}</span>
//                                 <span className="text-xs text-gray-500">
//                                   {applicant.role}
//                                 </span>
//                               </div>
//                             </div>
//                           </TableCell>
//                           <TableCell>
//                             {new Date(applicant.appliedDate).toLocaleDateString()}
//                           </TableCell>
//                           <TableCell className="text-center">
//                             <Badge
//                               variant={statusMap[applicant.status].variant}
//                               className="capitalize"
//                             >
//                               {statusMap[applicant.status].label}
//                             </Badge>
//                           </TableCell>
//                           <TableCell className="text-right">
//                             <Button variant="ghost" size="icon" asChild>
//                               <Link href={`/dashboard/applications/${applicant.id}`}>
//                                 <Eye className="h-4 w-4" />
//                               </Link>
//                             </Button>
//                           </TableCell>
//                         </TableRow>
//                       ))}
//                     </TableBody>
//                   </Table>
//                 </div>
//               )}
//             </CardContent>
//             <CardFooter className="border-t flex justify-end pt-6">
//               <Button asChild>
//                 <Link href={`/dashboard/applications?jobId=${job.id}`}>
//                   View All Applicants
//                 </Link>
//               </Button>
//             </CardFooter>
//           </Card>
//         </div>

//         <div className="w-full md:w-1/3 space-y-6">
//           <Card>
//             <CardHeader>
//               <CardTitle>Job Summary</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Status:</span>
//                 <Badge
//                   variant={jobStatus === "active" ? "success" : "secondary"}
//                   className="capitalize"
//                 >
//                   {jobStatus}
//                 </Badge>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Type:</span>
//                 <span>{job.type}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Category:</span>
//                 <span>{job.category}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Experience:</span>
//                 <span>{job.experienceLevel}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Location:</span>
//                 <span>{job.location}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Posted Date:</span>
//                 <span>{new Date(job.postedDate).toLocaleDateString()}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Applications:</span>
//                 <span>{job.applications}</span>
//               </div>
//               {job.salary && (
//                 <div className="flex justify-between">
//                   <span className="text-gray-500">Salary Range:</span>
//                   <span>
//                     {job.salary.min.toLocaleString()} - {job.salary.max.toLocaleString()} {job.salary.currency}
//                   </span>
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader>
//               <CardTitle>Organization</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="flex items-center gap-4 mb-4">
//                 <Avatar className="h-10 w-10">
//                   <AvatarImage src={job.organization.logo} alt={job.organization.name} />
//                   <AvatarFallback>{job.organization.name.slice(0, 2)}</AvatarFallback>
//                 </Avatar>
//                 <div>
//                   <h3 className="font-medium">{job.organization.name}</h3>
//                 </div>
//               </div>
//               <Button className="w-full" variant="outline" asChild>
//                 <Link href={`/dashboard/organizations/${job.organization.id}`}>
//                   <Building className="mr-2 h-4 w-4" />
//                   View Organization
//                 </Link>
//               </Button>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader>
//               <CardTitle>Actions</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <Button className="w-full justify-start" variant={jobStatus === "active" ? "default" : "outline"}>
//                 <Clock className="mr-2 h-4 w-4" />
//                 {jobStatus === "active" ? "Close Job Listing" : "Reopen Job Listing"}
//               </Button>
//               <Button className="w-full justify-start" asChild>
//                 <Link href={`/dashboard/jobs/${job.id}/edit`}>
//                   <Edit className="mr-2 h-4 w-4" />
//                   Edit Job
//                 </Link>
//               </Button>
//               <Button className="w-full justify-start" variant="outline" asChild>
//                 <Link href={`/jobs/${job.id}`} target="_blank">
//                   <ExternalLink className="mr-2 h-4 w-4" />
//                   View Public Listing
//                 </Link>
//               </Button>
//               <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
//                 <DialogTrigger asChild>
//                   <Button variant="destructive" className="w-full justify-start">
//                     <Trash2 className="mr-2 h-4 w-4" />
//                     Delete Job
//                   </Button>
//                 </DialogTrigger>
//                 <DialogContent>
//                   <DialogHeader>
//                     <DialogTitle>Are you sure?</DialogTitle>
//                     <DialogDescription>
//                       This action cannot be undone. This will permanently delete the
//                       job listing "{job.title}" and all associated data.
//                     </DialogDescription>
//                   </DialogHeader>
//                   <DialogFooter>
//                     <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
//                       Cancel
//                     </Button>
//                     <Button variant="destructive" onClick={handleDeleteJob}>
//                       Delete Job
//                     </Button>
//                   </DialogFooter>
//                 </DialogContent>
//               </Dialog>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default JobDetail;

"use client"

import { use, useEffect, useState } from "react";
// import {  Link, useNavigate } from "react-router-dom";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  MapPin,
  Building,
  Briefcase,
  Clock,
  Users,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  ExternalLink
} from "lucide-react";
import { toast } from "react-hot-toast";
import { deleteJob, fetchJobDetails, updateJobStatus } from "@/actions/jobActions";
import { capitalize, formatContent } from "@/lib/utils";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";

// Sample data for jobs (this would be fetched from API)
// const jobs = [
//   {
//     id: "1",
//     title: "Senior Software Engineer",
//     organization: {
//       id: "1",
//       name: "TechCorp",
//       logo: "https://ui-avatars.com/api/?name=TechCorp&background=0D8ABC&color=fff",
//     },
//     location: "New York, NY",
//     type: "Full-time",
//     experienceLevel: "Senior",
//     category: "Engineering",
//     applications: 24,
//     status: "active",
//     postedDate: "2023-04-10",
//     salary: {
//       min: 120000,
//       max: 150000,
//       currency: "USD",
//     },
//     description: `
// We are looking for a Senior Software Engineer to join our growing team. You will be responsible for designing, developing, and maintaining high-performance, reliable, and reusable software components.

// As a Senior Software Engineer, you will work closely with product managers, designers, and other engineers to build new features and improve existing ones. You'll also mentor junior engineers and contribute to technical discussions and architecture decisions.
//     `,
//     requirements: `
// - 5+ years of professional software development experience
// - Strong proficiency in JavaScript/TypeScript and React
// - Experience with modern frontend development practices and tools
// - Knowledge of backend technologies and API design
// - Excellent problem-solving skills and attention to detail
// - Strong communication and collaboration skills
// - Bachelor's degree in Computer Science or related field (or equivalent experience)
//     `,
//     benefits: `
// - Competitive salary and equity package
// - Comprehensive health, dental, and vision insurance
// - 401(k) with company match
// - Flexible work schedule and remote options
// - Professional development budget
// - Regular team events and offsites
// - Modern equipment and tools
//     `,
//     applicants: [
//       {
//         id: "a1",
//         name: "Sarah Johnson",
//         role: "Frontend Developer",
//         appliedDate: "2023-04-15",
//         status: "screening",
//         avatar: "https://randomuser.me/api/portraits/women/44.jpg",
//       },
//       {
//         id: "a2",
//         name: "Michael Chen",
//         role: "Full Stack Engineer",
//         appliedDate: "2023-04-14",
//         status: "interview",
//         avatar: "https://randomuser.me/api/portraits/men/32.jpg",
//       },
//       {
//         id: "a3",
//         name: "Emily Rodriguez",
//         role: "Senior Developer",
//         appliedDate: "2023-04-18",
//         status: "applied",
//         avatar: "https://randomuser.me/api/portraits/women/67.jpg",
//       },
//       {
//         id: "a4",
//         name: "David Kim",
//         role: "Software Engineer",
//         appliedDate: "2023-04-10",
//         status: "rejected",
//         avatar: "https://randomuser.me/api/portraits/men/85.jpg",
//       },
//     ],
//   },
// ];

// const data = {
//   id: "",
//   title: "",
//   organizationName: "",
//   location: "",
//   type: "",
//   category: "",
//   experienceLevel: "",
//   salaryMin: "",
//   salaryMax: "",
//   description: "",
//   requirements: "",
//   benefits: "",
// }

const statusMap = {
  applied: { label: "Applied", variant: "secondary" },
  screening: { label: "Screening", variant: "default" },
  interview: { label: "Interview", variant: "default" },
  offer: { label: "Offer", variant: "success" },
  hired: { label: "Hired", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
};

const JobDetail = ({ params }) => {

  const [job, setJob] = useState();
  const [jobStatus, setJobStatus] = useState("");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);


  const { id } = use(params);
  const router = useRouter();


  useEffect(() => {

    const fetchSpecificJobDetails = async () => {
      try {
        const res = await fetchJobDetails(id);
        setJob(res?.data);
        setJobStatus(res?.data?.status);
        setDataLoaded(true)
      } catch (error) {
        console.error(error);
        toast.error(error, { position: "bottom-right" })
      }
    }
    if (id) {
      fetchSpecificJobDetails();
    }
  }, [id])


  const handleUpdateJobStatus = async (updatedStatus, jobId) => {
    setIsUpdating(true);
    try {

      const res = await updateJobStatus(updatedStatus, jobId);
      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        setJobStatus(res?.data?.status)
        setIsUpdating(false);

      }

    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" });
      setIsUpdating(false);
    }

  };

  const handleDeleteJob = async (jobId) => {

    if (isLoading || redirecting) return;

    setIsLoading(true);
    try {

      const res = await deleteJob(jobId);
      if (res?.success === true) {
        setRedirecting(true);
        router.push("/dashboard/jobs");
        toast.success(res?.message, { position: "bottom-right" });
        setIsLoading(false);
      }

    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" });
      setIsLoading(false);
    }

  };

  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }


  if (!job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold">Job Not Found</h2>
        <p>The job you are looking for does not exist or has been removed.</p>
        <Button asChild>
          <Link href="/dashboard/jobs">Back to Jobs</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <Button
          variant="ghost"
          className="w-fit p-0 mb-2"
          asChild
        >
          <Link href={"/dashboard/jobs"} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className="w-full md:w-2/3 space-y-6">
          <Card>
            <CardHeader className="flex flex-row gap-4 items-start">
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">{job.title}</CardTitle>
                  <Badge
                    variant={jobStatus === "ACTIVE" ? "success" : "secondary"}
                    className="capitalize"
                  >
                    {capitalize(jobStatus)}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Building className="mr-1 h-4 w-4" />
                    <Link href={`/dashboard/organizations/`} className="hover:text-blue-600">
                      {job?.organizationName}
                    </Link>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="mr-1 h-4 w-4" />
                    {job?.location}
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="mr-1 h-4 w-4" />
                    {job?.type}
                  </div>
                  <div className="flex items-center">
                    <Users className="mr-1 h-4 w-4" />
                    {capitalize(job?.experienceLevel)}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="mr-1 h-4 w-4" />
                    Posted on {new Date(job?.createdAt).toLocaleDateString()}
                  </div>
                  {/* {job.salary && ( */}
                  <div className="flex items-center">
                    <DollarSign className="mr-1 h-4 w-4" />
                    {job?.salaryMin} - {job?.salaryMax}
                  </div>
                  {/* )} */}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="description" className="space-y-6">
                <TabsList className="w-full grid grid-cols-3">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="requirements">Requirements</TabsTrigger>
                  <TabsTrigger value="benefits">Benefits</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="space-y-4">
                  <div>
                    <div className="prose max-w-none dark:prose-invert">
                      {formatContent(job?.description)}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="requirements" className="space-y-4">
                  <div>
                    <div className="prose max-w-none dark:prose-invert">
                      <ul className="space-y-2 list-disc pl-5">
                        {formatContent(job?.requirements)}
                      </ul>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="benefits" className="space-y-4">
                  <div>
                    <div className="prose max-w-none dark:prose-invert">
                      <ul className="space-y-2 list-disc pl-5">
                        {formatContent(job?.benefits)}
                      </ul>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="border-t flex  pt-6">

              <div className="flex gap-2 ml-auto">
                <Button variant="outline" asChild>
                  <Link href={`/dashboard/jobs/update/${job?.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Job
                  </Link>
                </Button>

                <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} disabled={isLoading || redirecting}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>

              </div>
            </CardFooter>
          </Card>

          {/* <Card>
            <CardHeader>
              <CardTitle>Applicants ({job.applicants.length})</CardTitle>
              <CardDescription>
                Candidates who have applied for this position
              </CardDescription>
            </CardHeader>
            <CardContent>
              {job.applicants.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                  <h3 className="text-lg font-medium">No applicants yet</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    There are no applicants for this job listing yet.
                  </p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Applied On</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {job.applicants.map((applicant) => (
                        <TableRow key={applicant.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={applicant.avatar} alt={applicant.name} />
                                <AvatarFallback>
                                  {applicant.name.split(" ").map((n) => n[0]).join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium">{applicant.name}</span>
                                <span className="text-xs text-gray-500">
                                  {applicant.role}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {new Date(applicant.appliedDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={statusMap[applicant.status].variant}
                              className="capitalize"
                            >
                              {statusMap[applicant.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" asChild>
                              <Link href={`/dashboard/applications/${applicant.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t flex justify-end pt-6">
              <Button asChild>
                <Link href={`/dashboard/applications?jobId=${job.id}`}>
                  View All Applicants
                </Link>
              </Button>
            </CardFooter>
          </Card> */}
        </div>

        <div className="w-full md:w-1/3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <Badge
                  variant={jobStatus === "ACTIVE" ? "success" : "secondary"}
                  className="capitalize"
                >
                  {capitalize(jobStatus)}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Type:</span>
                <span>{job?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Category:</span>
                <span>{job?.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Experience:</span>
                <span>{capitalize(job?.experienceLevel)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Location:</span>
                <span>{job?.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Posted Date:</span>
                <span>{new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Applications:</span>
                <span>{job?.applications?.length}</span>
              </div>
              {/* {job.salary && ( */}
              <div className="flex justify-between">
                <span className="text-gray-500">Salary Range:</span>
                <span>
                  {job.salaryMin} - {job.salaryMax} $
                </span>
              </div>
              {/* )} */}
            </CardContent>
          </Card>

          {/* <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={job.organization.logo} alt={job.organization.name} />
                  <AvatarFallback>{job.organization.name.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{job.organization.name}</h3>
                </div>
              </div>
              <Button className="w-full" variant="outline" asChild>
                <Link href={`/dashboard/organizations/${job.organization.id}`}>
                  <Building className="mr-2 h-4 w-4" />
                  View Organization
                </Link>
              </Button>
            </CardContent>
          </Card> */}

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {jobStatus === "ACTIVE" ? (
                <Button className="w-full justify-start" variant={"default"} onClick={() => handleUpdateJobStatus("CLOSED", job?.id)} disabled={isUpdating}>
                  <Clock className="mr-2 h-4 w-4" />
                  Close Job Listing
                </Button>
              ) : (
                <Button className="w-full justify-start" variant={"outline"} onClick={() => handleUpdateJobStatus("ACTIVE", job?.id)} disabled={isUpdating}>
                  <Clock className="mr-2 h-4 w-4" />
                  Reopen Job Listing
                </Button>
              )}


            </CardContent>
          </Card>
        </div>
      </div>
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              job listing {job.title} and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteJob(job?.id)} className="bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default JobDetail;