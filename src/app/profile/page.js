"use client"

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProfileInfo from "./ProfileInfo";
import UserApplications from "./UserApplications";
import { useSession } from "next-auth/react";
import { getProfileByRole } from "@/actions/profileActions";
import Loader from "@/components/Loader";

const ProfilePage = () => {

  const [activeTab, setActiveTab] = useState("info");
  const [personalInfo, setPersonalInfo] = useState();
  const [applications, setApplications] = useState([])
  const [dataLoaded, setDataLoaded] = useState(false);
  const { data: session } = useSession();


  useEffect(() => {

    const fetchUserProfile = async () => {
      const res = await getProfileByRole();
      
      if (res.success === true) {
        const formattedProfileData = formatProfileInfo(res?.data);
        const formattedApplicationsData = formatApplications(res?.data?.applications)
        if (formattedProfileData) {
          // if (formattedProfileData?.resumeUrl && formattedProfileData?.resumeKey) {
          //   setResumeUrl(formattedProfileData?.resumeUrl)
          //   setResumeKey(formattedProfileData?.resumeKey)
          // }          
          setPersonalInfo(formattedProfileData);
        }
        if (formattedApplicationsData) {
          setApplications(formattedApplicationsData)
        }
        setDataLoaded(true);
      }

    };

    if (session?.user) fetchUserProfile()

  }, [session]);

  const formatProfileInfo = (userData) => {
    return {
      name: userData?.name || "N/A",
      email: userData.email || "N/A",
      phone: userData?.profile?.phone || "",
      location: userData?.profile?.location || "N/A",
      headline: userData.profile?.headline || "N/A",
      bio: userData?.profile?.bio || "N/A",
      linkedInUrl: userData?.profile?.linkedInUrl || "",
      githubUrl: userData?.profile?.githubUrl || "",
      personalWebsite: userData.profile?.personalWebsite || "",
      resumeUrl: userData?.profile?.resumeUrl,
      resumeKey: userData?.profile?.resumeKey,
      isProfileCompleted: userData?.profile?.isProfileCompleted || false,
      skills: userData?.profile?.skills?.map((skill) => skill?.name) || [],
      education: userData?.profile?.education?.length > 0 ? userData?.profile?.education?.map((edu) => ({
        degree: edu?.degree || "N/A",
        institution: edu?.institution || "N/A",
        year: edu?.year || "N/A"
      })) : [{
        degree: "N/A",
        institution: "N/A",
        year: "N/A"

      }],
      experience: userData?.profile?.experience?.length > 0 ? userData?.profile?.experience?.map((exp) => ({
        title: exp?.title || "N/A",
        company: exp?.company || "N/A",
        duration: exp?.duration || "N/A",
        description: exp?.description || "N/A"
      })) : [{
        title: "N/A",
        company: "N/A",
        duration: "N/A",
        description: "N/A"
      }],
    }
  }

  const formatApplications = (userApplications) => {
    return userApplications.map((app) => ({
      id: app.id,
      job: {
        id: app?.job?.id,
        title: app?.job?.title,
        organization: app?.job?.organizationName,
        location: app?.job?.location,
      },
      user : {
        id :app?.user?.id 
      },
      appliedDate: new Date(app.createdAt).toLocaleDateString(),
      status: app?.status,
    }))
  }


  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight pt-20">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your profile information and job applications
        </p>
      </div>

      <Tabs
        defaultValue="info"
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid sm:max-w-sm md:max-w-lg w-full md:w-auto grid-cols-2 md:inline-flex">
          <TabsTrigger value="info">Profile Information</TabsTrigger>
          <TabsTrigger value="applications">My Applications</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <ProfileInfo userData={personalInfo} />
        </TabsContent>

        <TabsContent value="applications" className="space-y-6">
          <UserApplications userApplications={applications} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
