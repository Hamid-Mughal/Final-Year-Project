import {CheckInterviewStatus} from "@/actions/interviewActions"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Calendar, ChevronRight, FileText, Router } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// Sample data for user applications
// const userApplications = [
//   {
//     id: "1",
//     job: {
//       id: "1",
//       title: "Senior Frontend Developer",
//       organization: "TechCorp",
//       location: "Remote",
//     },
//     appliedDate: "2023-04-15",
//     status: "INTERVIEW",
//   },
//   {
//     id: "2",
//     job: {
//       id: "j2",
//       title: "UI/UX Designer",
//       organization: "DesignHub",
//       location: "San Francisco, CA",
//     },
//     appliedDate: "2023-04-10",
//     status: "REJECTED",
//   },
//   {
//     id: "3",
//     job: {
//       id: "j3",
//       title: "Product Manager",
//       organization: "ProductCo",
//       location: "New York, NY",
//     },
//     appliedDate: "2023-04-20",
//     status: "PENDING",
//   },
//   {
//     id: "4",
//     job: {
//       id: "j4",
//       title: "Full Stack Developer",
//       organization: "WebWorks",
//       location: "Remote",
//     },
//     appliedDate: "2023-04-05",
//     status: "ACCEPTED",
//   },
//   {
//     id: "5",
//     job: {
//       id: "j5",
//       title: "React Native Developer",
//       organization: "MobileTech",
//       location: "Austin, TX",
//     },
//     appliedDate: "2023-04-18",
//     status: "IN_REVIEW",
//   },
// ];

const statusMap = {
  PENDING: { label: "Pending", variant: "secondary" },
  IN_REVIEW: { label: "In Review", variant: "default" },
  INTERVIEW: { label: "Interview", variant: "default" },
  ACCEPTED: { label: "Accepted", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};



const UserApplications = ({ userApplications }) => {


  const router = useRouter();

  const handleClick = async (userId, jobId) => {
    try {
      const res = await CheckInterviewStatus(userId, jobId)
      if (res?.success === true) {
        localStorage.setItem("interviewFlowAllowed", "true");
        router.push(`/interview/${res?.data}`)
      } else {
        toast.error(res?.message, { position: "bottom-right" })
      }

    } catch (error) {
      console.error(error);
      toast.error(error, { position: "bottom-right" })
    }

  }


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Applications</CardTitle>
          <CardDescription>
            Track the status of your job applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {userApplications?.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium">No applications yet</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
                You have not applied to any jobs yet. Browse available positions and submit your first application.
              </p>
              <Button className="mt-4" asChild>
                <Link href="/jobs">Browse Jobs</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Job Position</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Applied Date</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userApplications.map((application) => (
                    <TableRow key={application.id}>
                      <TableCell className="font-medium">
                        {application.job.title}
                      </TableCell>
                      <TableCell>{application.job.organization}</TableCell>
                      <TableCell>{application.job.location}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          {new Date(application.appliedDate).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={statusMap[application.status].variant}
                          className="capitalize"
                        >
                          {statusMap[application.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" className={"bg-blue-600 text-white hover:bg-blue-700 hover:text-white"} disabled={application?.status !== "INTERVIEW"} onClick={() => handleClick(application?.user?.id, application?.job?.id)}>
                          Interview
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userApplications.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userApplications.filter(app => !["REJECTED", "ACCEPTED"].includes(app.status)).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Interviews Scheduled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userApplications.filter(app => app.status === "INTERVIEW").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Offers Received</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userApplications.filter(app => app.status === "ACCEPTED").length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserApplications;
