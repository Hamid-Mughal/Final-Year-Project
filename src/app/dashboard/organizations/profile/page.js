"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building,
  MapPin,
  Globe,
  Users,
  Calendar,
  FileText,
  Edit,
  Briefcase,
  ArrowLeft,
  Phone,
  Mail,
  ExternalLink,
  CheckCircle,
  Clock,
  Pencil,
  UserPlus,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { toast } from "react-hot-toast"
import { getOrgFullDetails, updateOrganization } from "@/actions/organizationActions";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader";
import { useForm } from "react-hook-form";
import { organizationUpdateSchema, } from "@/lib/zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

// const organizationData = {
//   id: "org-123",
//   name: "TechCorp Inc.",
//   logo: "https://source.unsplash.com/random/200x200/?logo",
//   coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab",
//   description: "TechCorp is a leading technology company focused on creating innovative solutions for businesses and consumers. With over 10 years of experience in the industry, we have established ourselves as a trusted partner for digital transformation.",
//   industry: "Technology",
//   size: "501-1000",
//   founded: "2010",
//   location: "San Francisco, CA",
//   website: "https://techcorp-example.com",
//   phone: "+1 (415) 555-1234",
//   email: "contact@techcorp-example.com",
//   socialMedia: {
//     linkedin: "https://linkedin.com/company/techcorp",
//     twitter: "https://twitter.com/techcorp",
//     facebook: "https://facebook.com/techcorp"
//   },
//   profileCompletion: 85,
//   missingInfo: ["Company culture", "Benefits information"],
//   jobs: [
//     {
//       id: "job-1",
//       title: "Senior Frontend Developer",
//       location: "San Francisco, CA",
//       type: "Full-time",
//       postedAt: "2023-10-15",
//       applications: 24,
//       status: "active"
//     },
//     {
//       id: "job-2",
//       title: "Product Manager",
//       location: "Remote",
//       type: "Full-time",
//       postedAt: "2023-10-10",
//       applications: 42,
//       status: "active"
//     },
//     {
//       id: "job-3",
//       title: "DevOps Engineer",
//       location: "New York, NY",
//       type: "Full-time",
//       postedAt: "2023-09-28",
//       applications: 18,
//       status: "active"
//     },
//     {
//       id: "job-4",
//       title: "UX/UI Designer",
//       location: "San Francisco, CA",
//       type: "Contract",
//       postedAt: "2023-09-15",
//       applications: 36,
//       status: "closed"
//     }
//   ],
//   team: [
//     {
//       id: "emp-1",
//       name: "Sarah Johnson",
//       role: "CEO",
//       avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
//     },
//     {
//       id: "emp-2",
//       name: "Michael Chen",
//       role: "CTO",
//       avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
//     },
//     {
//       id: "emp-3",
//       name: "Jessica Williams",
//       role: "HR Director",
//       avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
//     },
//     {
//       id: "emp-4",
//       name: "David Kim",
//       role: "Engineering Manager",
//       avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
//     },
//   ],
//   recentActivity: [
//     {
//       id: "act-1",
//       type: "job_posted",
//       title: "Posted a new job: Senior Frontend Developer",
//       time: "2 days ago"
//     },
//     {
//       id: "act-2",
//       type: "application_reviewed",
//       title: "Reviewed 5 applications for Product Manager",
//       time: "3 days ago"
//     },
//     {
//       id: "act-3",
//       type: "interview_scheduled",
//       title: "Scheduled interview with John Doe for DevOps Engineer",
//       time: "1 week ago"
//     }
//   ]
// };

const OrganizationProfile = () => {

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [organization, setOrganization] = useState();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: session, update } = useSession();
  const router = useRouter();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const form = useForm({
    resolver: zodResolver(organizationUpdateSchema),
    defaultValues: {
      name: "",
      email: "",
      industry: "",
      description: "",
      location: "",
      website: "",
    },
  });



  useEffect(() => {
    const fetchOrganizationProfile = async () => {
      const res = await getOrgFullDetails(session?.user?.organizationId, 4);
      if (res?.success) {
        const formattedData = formatOrganizationData(res?.data);
        setOrganization(formattedData);
        setDataLoaded(true)
      }

    };

    if (session?.user) fetchOrganizationProfile()
  }, [session]);


  const formatOrganizationData = (data) => {
    return {
      id: data?.id,
      name: data?.name || "N/A",
      logo: data?.profile?.logoUrl || "https://source.unsplash.com/random/200x200/?logo",
      description: data?.profile?.description,
      industry: data?.profile?.industry,
      founded: new Date(data?.createdAt).getFullYear(),
      location: data?.profile?.location || "N/A",
      website: data?.profile?.website || "",
      email: session?.user?.email,
      profileCompleted: data?.profile?.isProfileCompleted || false,
      jobs: data?.jobs?.map(job => ({
        id: job?.id,
        title: job?.title,
        location: job?.location,
        type: job?.type,
        postedAt: job?.createdAt.toLocaleDateString(),
        applications: job?._count?.applications ?? 0,
        status: job?.status
      })),

    }
  };

  const startEditing = () => {
    setIsEditing(!isEditing);
    form.reset(organization)
  }

  const onSubmit = async (data) => {

    try {
      setIsLoading(true);
      const res = await updateOrganization(session?.user?.organizationId, data,);
      if (res?.success === true) {
        toast.success(res?.message || "Profile updated successfully", { position: "bottom-right" });

        //  Refresh the session data without re-authentication
        await update({
          name: data.name,
          email: session?.user?.email,
          role: session?.user?.role,
          organizationId: session?.user?.organizationId,
        });

        router.refresh();

      } else {
        toast.error(res?.message, { position: "bottom-right" });
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error("Error updating user profile", { position: "bottom-right" });
    } finally {
      setIsLoading(false);
      setIsEditing(false)
    }
  };


  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }


  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-bold">Organization Settings</h1>
        </div>

        {organization?.profileCompleted ? <Button asChild variant="outline" onClick={() => startEditing()}>
          <div>
            {!isEditing ? <Edit className="h-4 w-4 mr-2" /> : <X className="h-4 w-4 mr-2" />}
            {isEditing ? "Cancel" : "Edit Profile"}
          </div>
        </Button> : <Button variant="outline" size="sm" className="text-blue-600 border-blue-200">
          <Link href={"/dashboard/organizations/profileCompletion"} className="flex items-center">
            <Pencil className="h-3 w-3 mr-1" />
            Complete Profile
          </Link>

        </Button>}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input type="email" {...field} readOnly />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input className="pl-9" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Industry <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input className="pl-9" {...field} placeholder="https://" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <div className="relative">
                        <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Textarea className="pl-9 min-h-[100px]" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      ) : (<>

        <div className="rounded-xl  bg-white shadow">
          <div className="relative px-6 py-2 ">
            <div className="flex flex-col md:flex-row md:items-end mb-4">
              <Avatar className="h-24 w-24 border-4 border-white shadow-md">
                <AvatarImage src={organization.logo} alt={organization.name} />
                <AvatarFallback className="text-2xl font-bold">
                  {organization.name.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <div className="mt-4 md:mt-0 md:ml-6 md:mb-2 flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{organization.name}</h2>
                    <div className="flex items-center text-gray-600 space-x-4 mt-1">
                      <span className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {organization.location}
                      </span>
                      <span className="flex items-center">
                        <Globe className="h-4 w-4 mr-1" />
                        <a
                          href={organization.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Website
                        </a>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {organization?.profileCompleted && <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white rounded-lg shadow p-6">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="jobs">Job Postings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>About</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-line">
                      {organization.description}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <Mail className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="font-medium">{organization.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Globe className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Website</p>
                          <a
                            href={organization?.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:underline flex items-center"
                          >
                            {organization?.website?.replace(/^https?:\/\//, '')}
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-5 w-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Location</p>
                          <p className="font-medium">{organization.location}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Company Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b">
                      <span className="text-gray-500">Industry</span>
                      <span className="font-medium">{organization.industry}</span>
                    </div>
                    <div className="flex justify-between items-center pb-2 border-b">
                      <span className="text-gray-500">Founded</span>
                      <span className="font-medium">{organization.founded}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500">Active job posts</span>
                      <span className="font-medium">{organization.jobs.filter(job => job.status === 'ACTIVE').length}</span>
                    </div>
                  </CardContent>
                </Card>

              </div>
            </div>
          </TabsContent>

          <TabsContent value="jobs" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Job Listings</h3>
              <Button asChild>
                <Link href="/dashboard/jobs/create">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Post New Job
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {organization.jobs.map((job) => (
                <Card key={job.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          <Link
                            href={`/dashboard/jobs/${job.id}`}
                            className="hover:text-blue-600 transition-colors"
                          >
                            {job.title}
                          </Link>
                        </CardTitle>
                        <CardDescription className="flex items-center mt-1">
                          <MapPin className="h-3.5 w-3.5 mr-1" />
                          {job.location}
                        </CardDescription>
                      </div>
                      <Badge
                        className={job.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                      >
                        {job.status === 'ACTIVE' ? 'Active' : 'Closed'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-gray-700">
                        {job.type}
                      </Badge>
                      <Badge variant="outline" className="text-gray-700 flex items-center">
                        <Users className="h-3 w-3 mr-1" />
                        {job.applications} applications
                      </Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between pt-2 border-t text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-3.5 w-3.5 mr-1.5" />
                      Posted on {formatDate(job.postedAt)}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/jobs/${job.id}`}>
                          View
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/jobs/update/${job.id}`}>
                          Edit
                        </Link>
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>}
      </>
      )}
    </div>
  );
};

export default OrganizationProfile;