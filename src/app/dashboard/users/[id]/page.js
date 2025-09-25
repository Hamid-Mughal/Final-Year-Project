"use client"

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Briefcase,
    Trash2,
    FileText,
    Edit,
} from "lucide-react";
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
import { formatPhoneNumberIntl } from 'react-phone-number-input'
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { deleteCandidate, fetchUserProfileDetails } from "@/actions/profileActions";
import { capitalize } from "@/lib/utils";
import Loader from "@/components/Loader";




const UserDetail = ({ params }) => {

    const [user, setUser] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [redirecting, setRedirecting] = useState(false);

    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [dataLoaded, setDataLoaded] = useState(false);


    const { id } = use(params);
    const router = useRouter();


    useEffect(() => {

        const fetchSpecificUserDetails = async () => {
            try {
                const res = await fetchUserProfileDetails(id);
                if (res?.success === true) {
                    const formattedData = formatUserProfileData(res?.data)
                    setUser(formattedData);
                    setDataLoaded(true)
                }
            } catch (error) {
                console.error(error);
                toast.error(error, { position: "bottom-right" })
            }
        }
        if (id) {
            fetchSpecificUserDetails();
        }
    }, [id])


    const formatUserProfileData = (user) => {
        const formattedData = {
            id: user?.id || "",
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.profile?.phone || "",
            role: user?.role,
            avatar: "https://randomuser.me/api/portraits" || "",
            status: user?.status,
            joinedDate: user?.createdAt.toISOString().split('T')[0] || "",
            location: user?.profile?.location || "",
            skills: user?.profile?.skills?.map(skill => skill?.name) || [],
            education: user?.profile?.education?.length > 0 ? user?.profile?.education?.map(edu => ({
                degree: edu?.degree,
                institution: edu?.institution,
                year: edu?.year,
            })) : [{ degree: "", institution: "", year: "" }],
            experience: user?.profile?.experience?.length > 0 ?
                user?.profile?.experience?.map(exp => ({
                    title: exp.title,
                    company: exp.company,
                    duration: exp.duration,
                    description: exp.description,
                })) : [{ title: "", company: "", duration: "", description: "" }],

            appliedJobs: user?.applications?.map(app => ({
                id: app?.id,
                title: app?.job?.title,
                company: app?.job?.organizationName,
                appliedDate: app?.createdAt.toISOString().split('T')[0],
                status: app?.status,
            })),

        }
        return formattedData;
    }


    const handleDelete = async (userId) => {

        if (isLoading || redirecting) return;


        try {
            const res = await deleteCandidate(userId);

            if (res?.success === true) {
                toast.success(res?.message, { position: "bottom-right" });
                setRedirecting(true);
                router.push("/dashboard/users")
            }

        } catch (error) {
            console.error(error);
            toast.error(res?.message, { position: "bottom-right" });
        }
    };

    // Status badge variants
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "ACTIVE":
                return "success";
            case "INVACTIVE":
                return "secondary";
            case "SUSPENDED":
                return "destructive";
            default:
                return "default";
        }
    };

    // Application status badge variants
    const getApplicationStatusBadgeVariant = (status) => {
        switch (status) {
            case "PENDING":
                return "secondary";
            case "IN_REVIEW":
                return "default";
            case "INTERVIEW":
                return "default";
            case "ACCEPTED":
                return "success";
            case "REJECTED":
                return "destructive";
            default:
                return "default";
        }
    };


    // Show loading state while data is being fetched
    if (!dataLoaded) {
        return (
            <Loader />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <Button
                        variant="ghost"
                        className="w-fit p-0 mb-2"
                        asChild
                    >
                        <Link href={"/dashboard/users"} className="flex items-center">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Users
                        </Link>
                    </Button>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" asChild>
                        <Link href={`/dashboard/users/update/${id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </Link>
                    </Button>
                    <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} disabled={isLoading || redirecting}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xl font-bold">Profile</CardTitle>
                        <Badge variant={getStatusBadgeVariant(user.status)}>
                            {capitalize(user?.status)}
                        </Badge>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="flex flex-col items-center space-y-4 mb-6">
                            <Avatar className="h-24 w-24">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback>
                                    {user.name
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                </AvatarFallback>
                            </Avatar>
                            <div className="space-y-1 text-center">
                                <h3 className="text-xl font-semibold">{user.name}</h3>
                                <p className="text-sm text-muted-foreground">{user.role}</p>
                            </div>
                        </div>

                        <Separator className="my-4" />

                        <div className="space-y-4">
                            <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{user.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{formatPhoneNumberIntl(user.phone)}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{user.location}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">
                                    Joined on{" "}
                                    {new Date(user.joinedDate).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </span>
                            </div>
                        </div>

                        <Separator className="my-4" />

                        <div className="space-y-2">
                            <h4 className="text-sm font-medium">Skills</h4>
                            <div className="flex flex-wrap gap-2">
                                {user.skills.map((skill, index) => (
                                    <Badge key={index} variant="outline">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="md:col-span-2 space-y-6">
                    <Tabs defaultValue="experience">
                        <TabsList className="grid grid-cols-3 w-full">
                            <TabsTrigger value="experience">Experience</TabsTrigger>
                            <TabsTrigger value="education">Education</TabsTrigger>
                            <TabsTrigger value="applications">Applications</TabsTrigger>
                        </TabsList>

                        <TabsContent value="experience" className="space-y-6 pt-4">
                            <h3 className="text-lg font-semibold">Work Experience</h3>
                            {user.experience.map((exp, index) => (
                                <Card key={index}>
                                    <CardContent className="pt-6">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-semibold">{exp.title}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {exp.company} • {exp.duration}
                                                </p>
                                            </div>
                                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <p className="mt-2 text-sm">{exp.description}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </TabsContent>

                        <TabsContent value="education" className="space-y-6 pt-4">
                            <h3 className="text-lg font-semibold">Education</h3>
                            {user.education.map((edu, index) => (
                                <Card key={index}>
                                    <CardContent className="pt-6">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-semibold">{edu.degree}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {edu.institution} • {edu.year}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </TabsContent>

                        <TabsContent value="applications" className="space-y-6 pt-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Job Applications</h3>
                                <Badge variant="outline" className="ml-2">
                                    {user.appliedJobs.length} Total
                                </Badge>
                            </div>

                            {user.appliedJobs.length === 0 ? (
                                <Card>
                                    <CardContent className="flex flex-col items-center justify-center py-8">
                                        <FileText className="h-12 w-12 text-gray-400 mb-4" />
                                        <h3 className="text-lg font-medium">No applications yet</h3>
                                        <p className="text-sm text-gray-500 text-center mt-1">
                                            This user has not applied to any jobs yet.
                                        </p>
                                    </CardContent>
                                </Card>
                            ) : (
                                user.appliedJobs.map((app, index) => (
                                    <Card key={index}>
                                        <CardContent className="pt-6">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <h4 className="font-semibold">{app.title}</h4>
                                                    <p className="text-sm text-muted-foreground">
                                                        {app.company} • Applied on{" "}
                                                        {new Date(app.appliedDate).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant={
                                                        getApplicationStatusBadgeVariant(app.status)
                                                    }
                                                >
                                                    {capitalize(app?.status)}
                                                </Badge>
                                            </div>
                                            <div className="mt-4 flex justify-end">
                                                <Button size="sm" variant="outline" asChild>
                                                    <Link href={`/dashboard/applications/${app?.id}`}>
                                                        View Application
                                                    </Link>
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete {user.name} account and all associated data.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(user?.id)} className="bg-red-600">
                            {isLoading ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default UserDetail;
