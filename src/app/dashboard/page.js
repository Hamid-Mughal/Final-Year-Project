"use client"

import { BarChart2, Briefcase, Mail, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecentApplicationsTable } from "@/components/dashboard/RecentApplicationsTable";
import { RecentJobsTable } from "@/components/dashboard/RecentJobsTable";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { activeJobCountByRole, getJobsByRole } from "@/actions/jobActions";
import { applicationCountByRole, getAllApplicationsByRole } from "@/actions/applicationsActions";
import Loader from "@/components/Loader";
import { organizationCount } from "@/actions/organizationActions";
import clsx from "clsx";

const Dashboard = () => {


  const [organizationsCount, setOrganizationsCount] = useState(0);
  const [jobsCount, setJobsCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);

  const [dataLoaded, setDataLoaded] = useState(false);
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])

  const { data: session } = useSession();

  useEffect(() => {

    const fetchRecentJobsAndApplication = async () => {

      try {

        const res1 = await getJobsByRole({ limit: 5 });
        const res2 = await getAllApplicationsByRole({limit: 5 });

        if (session?.user?.role === "ADMIN") {
          const res3 = await organizationCount();

          if (res3.success) {
            const count = await res3?.data;
            setOrganizationsCount(count)
          }
        };

        const res4 = await activeJobCountByRole();
        const res5 = await applicationCountByRole();

        if (res4.success && res5.success) {
          const activeJobCount = await res4?.data;
          const applicationCount = await res5?.data;

          setJobsCount(activeJobCount);
          setApplicationsCount(applicationCount);
        }


        if (res1.success && res2.success) {
          const recentJobsData = await res1?.data?.jobs;
          const recentApplicationsData = await res2?.data?.jobApplications;
          const formattedJobsData = formatJobsData(recentJobsData)
          const formattedApplicationsData = formatApplication(recentApplicationsData);
          if (formattedJobsData) {
            setJobs(formattedJobsData);
          }
          if (formattedApplicationsData) {
            setApplications(formattedApplicationsData);
          }
          setDataLoaded(true)
        }

      } catch (error) {
        console.error(error);
      }

    }

    if (session?.user) fetchRecentJobsAndApplication()

  }, [session]);


  const formatJobsData = (jobsData) => {

    return jobsData.map((job) => ({
      id: job.id,
      title: job.title || "N/A",
      organizationName: job.organizationName || "N/A",
      location: job.location || "N/A",
      type: job.type || "Remote",
      experienceLevel: job.experienceLevel || "N/A",
      category: job.category || "N/A",
      applications: job._count?.applications ?? 0,
      status: job.status || "",
      postedDate: new Date(job.createdAt).toLocaleDateString(),
    }))

  };

 const formatApplication = (applications) => {
    return applications.map(application => ({
        id: application.id || "",
        candidate: {
            name: application.user?.name || "",
            email: application.user?.email || "",
        },
        job: {
            id: application.job?.id || "",
            title: application.job?.title || "",
            organization: application.job?.organizationName || "",
        },
        appliedDate: application.createdAt?.toISOString().split("T")[0] || "",
        status: application.status || "",
    }));
};



  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your recruitment activity
        </p>
      </div>

      <div className={clsx("grid gap-4 md:grid-cols-2 lg:grid-cols-2", { "lg:grid-cols-3": session?.user?.role === "ADMIN" })}>
        {session?.user?.role === "ADMIN" && <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Organizations
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationsCount}</div>
          </CardContent>
        </Card>}


        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Jobs
            </CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {jobsCount}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Applications Received
            </CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {applicationsCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="recent-jobs" className="space-y-4">
        <TabsList className="grid w-full md:w-auto grid-cols-2 md:inline-flex sm:max-w-sm md:max-w-lg">
          <TabsTrigger value="recent-jobs">Recent Jobs</TabsTrigger>
          <TabsTrigger value="recent-applications">Recent Applications</TabsTrigger>
        </TabsList>

        <TabsContent value="recent-jobs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Jobs</CardTitle>
              <CardDescription>
                Recently posted or updated job listings across all organizations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RecentJobsTable recentJobs={jobs} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent-applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>
                Recently received job applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RecentApplicationsTable recentApplications={applications} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;

