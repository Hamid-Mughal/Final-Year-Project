"use client"

import { use, useEffect, useState } from "react";
// import {  Link, useNavigate } from "react-router-dom";
import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

import { ArrowLeft, Eye, Edit, Trash2, MapPin, Globe, Users, Briefcase, PlusCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { deleteOrganization, getOrgFullDetails } from "@/actions/organizationActions";
import Loader from "@/components/Loader";
import { capitalize } from "@/lib/utils";
import { useRouter } from "next/navigation";


// Sample organization data
// const organizations = [
//   {
//     id: "1",
//     name: "TechCorp",
//     industry: "Technology",
//     location: "New York, NY",
//     website: "https://techcorp.example.com",
//     employees: 250,
//     description: "TechCorp is a leading technology company specializing in software development, cloud computing, and artificial intelligence solutions. Founded in 2010, we've helped hundreds of businesses transform their digital operations.",
//     status: "active",
//     logo: "https://ui-avatars.com/api/?name=TechCorp&background=0D8ABC&color=fff",
//     jobs: [
//       { id: "101", title: "Senior Software Engineer", location: "New York, NY", type: "Full-time", applicants: 24, posted: "2023-04-10" },
//       { id: "102", title: "DevOps Specialist", location: "Remote", type: "Full-time", applicants: 18, posted: "2023-04-12" },
//       { id: "103", title: "UX Researcher", location: "Boston, MA", type: "Contract", applicants: 10, posted: "2023-04-15" },
//     ],
//     team: [
//       { id: "201", name: "Jennifer Smith", role: "CEO", email: "jennifer@techcorp.example.com", avatar: "https://randomuser.me/api/portraits/women/44.jpg" },
//       { id: "202", name: "Robert Johnson", role: "CTO", email: "robert@techcorp.example.com", avatar: "https://randomuser.me/api/portraits/men/32.jpg" },
//       { id: "203", name: "Emily Davis", role: "HR Director", email: "emily@techcorp.example.com", avatar: "https://randomuser.me/api/portraits/women/67.jpg" }
//     ]
//   },
//   // Other organizations...
// ];

const OrganizationDetail = ({ params }) => {

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [organization, setOrganization] = useState();
  const [dataLoaded, setDataLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);


  const { id } = use(params);
  const router = useRouter();

  useEffect(() => {

    const fetchSpecificOrgDetails = async () => {
      try {
        const res = await getOrgFullDetails(id);
        if (res.success === true) {
          const formattedData = formatOrganizationData(res?.data)
          setOrganization(formattedData);
          setDataLoaded(true)
        }
      } catch (error) {
        console.error(error);
        toast.error(error, { position: "bottom-right" })
      }
    }
    if (id) {
      fetchSpecificOrgDetails();
    }
  }, [id])



  const handleDeleteOrganization = async (orgId) => {

    if (isLoading || redirecting) return;

    try {
      setIsLoading(true);
      const res = await deleteOrganization(orgId);
      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        setRedirecting(true);
        router.push("/dashboard/organizations");
        setIsLoading(false);
      }

    } catch (error) {
      console.error(error);
      toast.error(res?.message, { position: "bottom-right" });
      setIsLoading(false);
    }
  };


  const formatOrganizationData = (org) => {
    return {
      id: org.id,
      name: org.name || "",
      industry: org.profile?.industry || "N/A",
      location: org.profile?.location || "N/A",
      website: org.profile?.website || "N/A",
      description: org.profile?.description || "N/A",
      status: org.status,
      logo: org.profile?.logoUrl || "https://ui-avatars.com/api/?name=TechCorp&background=0D8ABC&color=fff",
      jobs: org.jobs?.map(job => ({
        id: job.id,
        title: job.title || "N/A",
        location: job.location || "N/A",
        type: job.type || "N/A",
        applicants: job._count?.applications ?? 0,
        posted: job.createdAt || "N/A"
      }))
    }
  }

  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }

  if (!organization) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h2 className="text-2xl font-bold">Organization Not Found</h2>
        <p>The organization you are looking for does not exist or has been removed.</p>
        <Button asChild>
          <Link href="/dashboard/organizations">Back to Organizations</Link>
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
          <Link href={"/dashboard/organizations"} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Organizations
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className="w-full md:w-2/3 space-y-6">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <Avatar className="h-16 w-16 rounded-md">
                <AvatarImage src={organization.logo} alt={organization.name} />
                <AvatarFallback className="rounded-md text-lg">{organization.name.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <CardTitle className="text-2xl">{organization.name}</CardTitle>
                <CardDescription>{organization.industry}</CardDescription>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 pt-1">
                  <div className="flex items-center">
                    <MapPin className="mr-1 h-4 w-4" />
                    {organization.location}
                  </div>
                  {organization.website && (
                    <a
                      href={organization.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center hover:text-blue-600"
                    >
                      <Globe className="mr-1 h-4 w-4" />
                      Website
                    </a>
                  )}

                </div>
              </div>
              <div className="sm:ml-auto flex items-center gap-2">
                <Badge
                  variant={organization.status === "ACTIVE" ? "success" : "secondary"}
                  className="capitalize"
                >
                  {capitalize(organization.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium">About</h3>
                  <p className="mt-2 text-gray-700">{organization.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="jobs" className="space-y-4">
            <TabsList className="w-full grid grid-cols-1">
              <TabsTrigger value="jobs">Job Listings</TabsTrigger>
              {/* <TabsTrigger value="team">Team Members</TabsTrigger> */}
            </TabsList>

            <TabsContent value="jobs" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Job Listings ({organization.jobs.length})</h3>
                <Button asChild>
                  <Link href="/dashboard/jobs/create">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Post New Job
                  </Link>
                </Button>
              </div>

              {organization.jobs.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium">No job listings yet</h3>
                    <p className="text-sm text-gray-500 text-center mt-1">
                      This organization has not posted any job listings yet.
                    </p>
                    <Button className="mt-4" asChild>
                      <Link href="/dashboard/jobs/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Post First Job
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">Job Title</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-center">Applicantions</TableHead>
                        <TableHead>Posted Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {organization.jobs.map(job => (
                        <TableRow key={job.id}>
                          <TableCell className="font-medium">{job.title}</TableCell>
                          <TableCell>{job.location}</TableCell>
                          <TableCell>{job.type}</TableCell>
                          <TableCell className="text-center">{job.applicants}</TableCell>
                          <TableCell>{new Date(job.posted).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" asChild>
                                <Link href={`/dashboard/jobs/${job.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button variant="ghost" size="icon" asChild>
                                <Link href={`/dashboard/jobs/update/${job.id}`}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            {/* <TabsContent value="team" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Team Members ({organization.team.length})</h3>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Team Member
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {organization.team.map(member => (
                  <Card key={member.id}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <Avatar className="h-20 w-20">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="text-lg font-medium">{member.name}</h4>
                          <p className="text-sm text-gray-500">{member.role}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex items-center">
                            <Mail className="mr-1 h-3 w-3" />
                            Email
                          </Button>
                          <Button variant="outline" size="sm">View Profile</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent> */}
          </Tabs>
        </div>

        <div className="w-full md:w-1/3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full justify-start" asChild>
                <Link href={`/dashboard/organizations/update/${organization.id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Organization
                </Link>
              </Button>
              <Button className="w-full justify-start" asChild>
                <Link href="/dashboard/jobs/create">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Post New Job
                </Link>
              </Button>
              <Button variant="destructive" className="w-full justify-start" onClick={() => setDeleteDialogOpen(true)} disabled={isLoading || redirecting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Organization
              </Button>

            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Organization Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Job Listings:</span>
                <span className="font-medium">{organization.jobs.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Applicantions:</span>
                <span className="font-medium">
                  {organization.jobs.reduce((acc, job) => acc + job.applicants, 0)}
                </span>
              </div>
              {/* <div className="flex justify-between">
                <span className="text-gray-500">Team Members:</span>
                <span className="font-medium">{organization.team.length}</span>
              </div> */}
              <div className="flex justify-between">
                <span className="text-gray-500">Status:</span>
                <Badge
                  variant={organization.status === "ACTIVE" ? "success" : "secondary"}
                  className="capitalize"
                >
                  {capitalize(organization.status)}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              organization {organization.name} and all associated job listings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteOrganization(organization?.id)} className="bg-red-600">
              {isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default OrganizationDetail;
