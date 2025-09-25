"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Shield,
    Edit,
    ArrowLeft,
    CheckCircle,
    Clock,
    Briefcase,
    BarChart,
    Users,
    Save,
    X
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-hot-toast"
import { useSession } from "next-auth/react";

// Sample admin data
const adminData = {
    id: "admin-123",
    name: "Alex Johnson",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
    email: "alex.johnson@example.com",
    phone: "+1 (555) 123-4567",
    role: "Senior Administrator",
    department: "Human Resources",
    location: "San Francisco, CA",
    joinedDate: "2020-03-15",
    lastActive: "2023-10-28T14:30:00",
    bio: "Experienced administrator with expertise in HR management and system configuration. Focused on improving operational efficiency and user experience.",
    permissions: [
        "User Management",
        "Content Moderation",
        "Settings Configuration",
        "Reports Access"
    ],
    profileCompletion: 85,
    missingInfo: ["Two-factor authentication", "Recovery email"],
    recentActivity: [
        {
            id: "act-1",
            type: "user_approved",
            title: "Approved 5 new user registrations",
            time: "2 hours ago"
        },
        {
            id: "act-2",
            type: "job_moderated",
            title: "Reviewed and published 3 job listings",
            time: "Yesterday"
        },
        {
            id: "act-3",
            type: "settings_updated",
            title: "Updated system email templates",
            time: "3 days ago"
        }
    ],
    stats: {
        usersManaged: 156,
        organizationsApproved: 42,
        reportsGenerated: 89,
        tasksCompleted: 215
    }
};

// const formSchema = z.object({
//     name: z.string().min(2, "Name must be at least 2 characters"),
//     email: z.string().email("Please enter a valid email address"),
//     phone: z.string().min(10, "Please enter a valid phone number"),
//     location: z.string().min(2, "Location is required"),
//     department: z.string().min(2, "Department is required"),
//     role: z.string().min(2, "Role is required"),
//     bio: z.string().optional(),
// });

const AdminProfile = () => {
    const [admin, setAdmin] = useState(adminData);
    const [activeTab, setActiveTab] = useState("overview");
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {data : session} = useSession();

    // const form = useForm({
    //     resolver: zodResolver(formSchema),
    //     defaultValues: {
    //         name: admin.name,
    //         email: admin.email,
    //         phone: admin.phone,
    //         location: admin.location,
    //         department: admin.department,
    //         role: admin.role,
    //         bio: admin.bio,
    //     },
    // });

    // const onSubmit = async (values) => {
    //     setIsSubmitting(true);

    //     // Simulate API call
    //     setTimeout(() => {
    //         console.log(values);
    //         setAdmin({
    //             ...admin,
    //             ...values
    //         });
    //         toast({
    //             title: "Profile updated",
    //             description: "Your admin profile has been successfully updated.",
    //         });
    //         setIsSubmitting(false);
    //         setIsEditing(false);
    //     }, 1000);
    // };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatDateTime = (dateTimeString) => {
        return new Date(dateTimeString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // if (isEditing) {
    //     return (
    //         <div className="container mx-auto py-6">
    //             <div className="flex items-center space-x-4 mb-6">
    //                 <Button variant="outline" size="icon" onClick={() => setIsEditing(false)}>
    //                     <ArrowLeft className="h-4 w-4" />
    //                 </Button>
    //                 <h1 className="text-2xl font-bold">Edit Admin Profile</h1>
    //             </div>

    //             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    //                 <div className="md:col-span-2">
    //                     <Card>
    //                         <CardHeader>
    //                             <CardTitle>Personal Information</CardTitle>
    //                         </CardHeader>
    //                         <CardContent>
    //                             <Form {...form}>
    //                                 <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
    //                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="name"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Full Name</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="email"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Email Address</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="phone"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Phone Number</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="location"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Location</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                     </div>

    //                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="department"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Department</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                         <FormField
    //                                             control={form.control}
    //                                             name="role"
    //                                             render={({ field }) => (
    //                                                 <FormItem>
    //                                                     <FormLabel>Role</FormLabel>
    //                                                     <FormControl>
    //                                                         <div className="relative">
    //                                                             <Shield className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
    //                                                             <Input className="pl-9" {...field} />
    //                                                         </div>
    //                                                     </FormControl>
    //                                                     <FormMessage />
    //                                                 </FormItem>
    //                                             )}
    //                                         />
    //                                     </div>

    //                                     <FormField
    //                                         control={form.control}
    //                                         name="bio"
    //                                         render={({ field }) => (
    //                                             <FormItem>
    //                                                 <FormLabel>Bio</FormLabel>
    //                                                 <FormControl>
    //                                                     <Textarea
    //                                                         placeholder="Tell us about yourself"
    //                                                         className="min-h-[100px]"
    //                                                         {...field}
    //                                                     />
    //                                                 </FormControl>
    //                                                 <FormMessage />
    //                                             </FormItem>
    //                                         )}
    //                                     />

    //                                     <div className="flex justify-end space-x-4">
    //                                         <Button
    //                                             type="button"
    //                                             variant="outline"
    //                                             onClick={() => setIsEditing(false)}
    //                                         >
    //                                             <X className="h-4 w-4 mr-2" />
    //                                             Cancel
    //                                         </Button>
    //                                         <Button type="submit" disabled={isSubmitting}>
    //                                             {isSubmitting ? "Saving..." : (
    //                                                 <>
    //                                                     <Save className="h-4 w-4 mr-2" />
    //                                                     Save Changes
    //                                                 </>
    //                                             )}
    //                                         </Button>
    //                                     </div>
    //                                 </form>
    //                             </Form>
    //                         </CardContent>
    //                     </Card>
    //                 </div>

    //                 <div className="space-y-6">
    //                     <Card>
    //                         <CardHeader>
    //                             <CardTitle>Profile Photo</CardTitle>
    //                         </CardHeader>
    //                         <CardContent>
    //                             <div className="flex flex-col items-center space-y-4">
    //                                 <Avatar className="h-24 w-24">
    //                                     <AvatarImage src={admin.avatar} alt={admin.name} />
    //                                     <AvatarFallback className="text-2xl font-bold bg-purple-200 text-purple-800">
    //                                         {admin.name.charAt(0) + admin.name.split(" ")[1]?.charAt(0)}
    //                                     </AvatarFallback>
    //                                 </Avatar>
    //                                 <div className="flex space-x-2">
    //                                     <Button size="sm" variant="outline">
    //                                         Upload New
    //                                     </Button>
    //                                     <Button size="sm" variant="outline" className="text-red-500">
    //                                         Remove
    //                                     </Button>
    //                                 </div>
    //                                 <p className="text-xs text-gray-500 text-center">
    //                                     Recommended: Square image, at least 300x300px
    //                                 </p>
    //                             </div>
    //                         </CardContent>
    //                     </Card>
    //                 </div>
    //             </div>
    //         </div>
    //     );
    // }

    return (
        <div className="container mx-auto py-6 space-y-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/dashboard">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <h1 className="text-2xl font-bold">Admin Profile Settings</h1>
                </div>
                {/* <Button onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                </Button> */}
            </div>



            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Admin Information</CardTitle>

                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Full Name</p>
                                        <p className="font-medium">{session?.user?.name}</p>
                                    </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-medium">{session?.user?.email}</p>
                                        </div>
                                </div>
                                {/* <div className="space-y-3">
                                    <div>
                                        <p className="text-sm text-gray-500">Joined Date</p>
                                        <p className="font-medium">{formatDate(admin.joinedDate)}</p>
                                    </div>
                                </div> */}
                            </div>
                        </CardContent>
                    </Card>


                </div>
            </div>

        </div>
    );
};

export default AdminProfile;