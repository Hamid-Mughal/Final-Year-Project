"use client"

import { use, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
    Card,
    CardContent,
    CardDescription,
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
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    ArrowLeft,
    Plus,
    Minus,
    Upload,
    User,
    Lock,
    EyeOff,
    Eye,
} from "lucide-react";
import { toast } from "react-hot-toast";
import PhoneNumberInput from "@/components/common/PhoneNumberInput";
import { profileSchema, profileUpdateSchema } from "@/lib/zod";
import { fetchUserProfileDetails, updateUserProfileData } from "@/actions/profileActions";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";


const UpdateUser = ({ params }) => {

    const { id } = use(params);
    const { data: session } = useSession();
    const router = useRouter();
    const isEditing = false;

    const [isLoading, setIsLoading] = useState(false);
    const [redirecting, setRedirecting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [skillInput, setSkillInput] = useState("");
    const [avatar, setAvatar] = useState(null);
    const [dataLoaded, setDataLoaded] = useState(false);

    const form = useForm({
        resolver: zodResolver(profileUpdateSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            role: "",
            status: "",
            location: "",
            headline: "",
            linkedInUrl: "",
            githubUrl: "",
            personalWebsite: "",
            bio: "",
            skills: [],
            education: [{ degree: "", institution: "", year: "" }],
            experience: [{ title: "", company: "", duration: "", description: "" }],
        },
    });

    const { reset } = form;

    useEffect(() => {
        const fetchSpecificCandidateDetails = async () => {
            try {
                const res = await fetchUserProfileDetails(id);
                if (res?.success === true) {
                    const formattedData = formatUserProfileData(res?.data);

                    // Reset form with formatted data
                    reset(formattedData);

                    // Set avatar if exists
                    if (formattedData.avatar) {
                        setAvatar(formattedData.avatar);
                    }

                    setDataLoaded(true);
                } else {
                    toast.error(res?.message || "Failed to fetch user details", { position: "bottom-right" });
                }
            } catch (error) {
                console.error('Error fetching user details:', error);
                toast.error("Error fetching user details", { position: "bottom-right" });
            }
        }

        if (id) {
            if (session?.user) fetchSpecificCandidateDetails();
        }
    }, [id, reset, session]);

    const formatUserProfileData = (user) => {
        const formattedData = {
            id: user?.id || "",
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.profile?.phone || "",
            role: user?.role || "",
            avatar: user?.profile?.avatar || "https://randomuser.me/api/portraits",
            status: user?.status || "",
            location: user?.profile?.location || "",
            headline: user?.profile?.headline || "",
            linkedInUrl: user?.profile?.linkedInUrl || "",
            githubUrl: user?.profile?.githubUrl || "",
            personalWebsite: user?.profile?.personalWebsite || "",
            bio: user?.profile?.bio || "",
            skills: user?.profile?.skills?.map(skill => skill?.name) || [],
            education: user?.profile?.education?.length > 0
                ? user?.profile?.education?.map(edu => ({
                    degree: edu?.degree || "",
                    institution: edu?.institution || "",
                    year: edu?.year || "",
                }))
                : [{ degree: "", institution: "", year: "" }],
            experience: user?.profile?.experience?.length > 0
                ? user?.profile?.experience?.map(exp => ({
                    title: exp?.title || "",
                    company: exp?.company || "",
                    duration: exp?.duration || "",
                    description: exp?.description || "",
                }))
                : [{ title: "", company: "", duration: "", description: "" }],
        };
        return formattedData;
    };

    const onSubmit = async (data) => {

        if (isLoading || redirecting) return;

        try {
            setIsLoading(true);
            const res = await updateUserProfileData(data, id);
            if (res?.success === true) {
                setRedirecting(true);
                router.push("/dashboard/users")
                toast.success(res?.message, { position: "bottom-right" });
            } else {
                toast.error(res?.message, { position: "bottom-right" });
            }
        } catch (error) {
            console.error('Update error:', error);
            toast.error("Error updating user profile", { position: "bottom-right" });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle adding a skill
    const addSkill = () => {
        if (skillInput.trim() && !form.getValues().skills.includes(skillInput)) {
            const currentSkills = form.getValues().skills;
            form.setValue("skills", [...currentSkills, skillInput.trim()]);
            setSkillInput("");
        }
    };

    // Handle removing a skill
    const removeSkill = (skill) => {
        const currentSkills = form.getValues().skills;
        form.setValue("skills", currentSkills.filter((s) => s !== skill));
    };

    // Handle education fields
    const addEducation = () => {
        const currentEducation = form.getValues().education;
        form.setValue("education", [
            ...currentEducation,
            { degree: "", institution: "", year: "" },
        ]);
    };

    const removeEducation = (index) => {
        const currentEducation = form.getValues().education;
        if (currentEducation.length > 1) {
            form.setValue(
                "education",
                currentEducation.filter((_, i) => i !== index)
            );
        }
    };

    // Handle experience fields
    const addExperience = () => {
        const currentExperience = form.getValues().experience;
        form.setValue("experience", [
            ...currentExperience,
            { title: "", company: "", duration: "", description: "" },
        ]);
    };

    const removeExperience = (index) => {
        const currentExperience = form.getValues().experience;
        if (currentExperience.length > 1) {
            form.setValue(
                "experience",
                currentExperience.filter((_, i) => i !== index)
            );
        }
    };

    // Handle avatar upload
    const handleAvatarChange = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            // In a real app, you'd upload this to your server/cloud storage
            // For demo, we'll use a local URL
            setAvatar(URL.createObjectURL(file));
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

            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Edit User
                </h1>
                <p className="text-muted-foreground">
                    Update user information and profile details
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6"> */}
                    <div className="grid grid-cols-1  gap-6">
                        {/* <Card className="md:col-span-1">
                            <CardHeader>
                                <CardTitle>Profile Picture</CardTitle>
                                <CardDescription>
                                    Upload a profile picture for this user
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col items-center space-y-4">
                                    <Avatar className="h-32 w-32">
                                        {avatar ? (
                                            <AvatarImage src={avatar} />
                                        ) : (
                                            <AvatarFallback className="bg-gray-200">
                                                <User className="h-12 w-12 text-gray-500" />
                                            </AvatarFallback>
                                        )}
                                    </Avatar>
                                    <div className="grid w-full max-w-sm items-center gap-1.5">
                                        <label
                                            htmlFor="avatar"
                                            className="w-full cursor-pointer rounded-md border-2 border-dashed border-gray-300 px-4 py-2 text-center text-sm text-gray-500 hover:bg-gray-50"
                                        >
                                            <Upload className="mx-auto h-4 w-4 mb-1" />
                                            {avatar ? "Change photo" : "Upload photo"}
                                            <Input
                                                id="avatar"
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={handleAvatarChange}
                                            />
                                        </label>
                                        {avatar && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setAvatar(null)}
                                            >
                                                Remove photo
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card> */}

                        {/* <div className="md:col-span-2 space-y-6"> */}
                        <div className="grid grid-cols-1 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>
                                        Enter the user basic information
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Full Name <span className="text-red-500">*</span></FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="John Doe" {...field} />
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
                                                        <Input
                                                            type="email"
                                                            placeholder="john.doe@example.com"
                                                            {...field}
                                                            readOnly
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <PhoneNumberInput form={form} />

                                        <FormField
                                            control={form.control}
                                            name="location"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="New York, USA"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="role"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Role <span className="text-red-500">*</span></FormLabel>
                                                    <Select
                                                        onValueChange={field.onChange}
                                                        value={field.value}
                                                    >
                                                        <FormControl className="w-full">
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select role" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="CANDIDATE">Candidate</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="status"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Status <span className="text-red-500">*</span></FormLabel>
                                                    <Select
                                                        onValueChange={field.onChange}
                                                        value={field.value}
                                                    >
                                                        <FormControl className="w-full">
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="ACTIVE">Active</SelectItem>
                                                            <SelectItem value="INACTIVE">Inactive</SelectItem>
                                                            <SelectItem value="SUSPENDED">Suspended</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Profile Information</CardTitle>
                                    <CardDescription>
                                        Enter the user profile information
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="headline"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Headline <span className="text-red-500">*</span></FormLabel>
                                                    <FormControl>
                                                        <Input {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="githubUrl"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Github URL</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="linkedInUrl"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>LinkedIn URL</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="personalWebsite"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Personal Website</FormLabel>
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
                                        name="bio"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Bio <span className="text-red-500">*</span></FormLabel>
                                                <FormControl>
                                                    <Textarea rows={4} {...field} placeholder="Brief description about yourself (max 500 characters)" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Skills</CardTitle>
                                    <CardDescription>Add the user professional skills</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Enter a skill (e.g., React)"
                                                value={skillInput}
                                                onChange={(e) => setSkillInput(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                                            />
                                            <Button type="button" onClick={addSkill}>
                                                Add
                                            </Button>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {form.watch("skills").map((skill, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center bg-gray-100 rounded-md px-3 py-1"
                                                >
                                                    <span>{skill}</span>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-auto p-1 ml-1"
                                                        onClick={() => removeSkill(skill)}
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle>Education</CardTitle>
                                            <CardDescription>Add educational background</CardDescription>
                                        </div>
                                        <Button type="button" size="sm" onClick={addEducation}>
                                            <Plus className="h-4 w-4 mr-1" /> Add Education
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {form.watch("education").map((_, index) => (
                                        <div key={index} className="space-y-4">
                                            {index > 0 && <Separator />}
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-sm font-medium">
                                                    Education #{index + 1}
                                                </h4>
                                                {form.watch("education").length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeEducation(index)}
                                                        className="text-red-500 hover:text-red-600 h-auto p-1"
                                                    >
                                                        <Minus className="h-3 w-3 mr-1" />
                                                        Remove
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <FormField
                                                    control={form.control}
                                                    name={`education.${index}.degree`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Degree/Certificate <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input
                                                                    placeholder="Bachelor of Science"
                                                                    {...field}
                                                                />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <FormField
                                                    control={form.control}
                                                    name={`education.${index}.institution`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Institution <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input placeholder="University name" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <FormField
                                                    control={form.control}
                                                    name={`education.${index}.year`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Year <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input placeholder="2018 - 2022" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle>Work Experience</CardTitle>
                                            <CardDescription>Add work history and experience</CardDescription>
                                        </div>
                                        <Button type="button" size="sm" onClick={addExperience}>
                                            <Plus className="h-4 w-4 mr-1" /> Add Experience
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {form.watch("experience").map((_, index) => (
                                        <div key={index} className="space-y-4">
                                            {index > 0 && <Separator />}
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-sm font-medium">
                                                    Experience #{index + 1}
                                                </h4>
                                                {form.watch("experience").length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeExperience(index)}
                                                        className="text-red-500 hover:text-red-600 h-auto p-1"
                                                    >
                                                        <Minus className="h-3 w-3 mr-1" />
                                                        Remove
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <FormField
                                                    control={form.control}
                                                    name={`experience.${index}.title`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Job Title <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input
                                                                    placeholder="Senior Developer"
                                                                    {...field}
                                                                />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <FormField
                                                    control={form.control}
                                                    name={`experience.${index}.company`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Company <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input placeholder="Company Name" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <FormField
                                                    control={form.control}
                                                    name={`experience.${index}.duration`}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Duration <span className="text-red-500">*</span></FormLabel>
                                                            <FormControl>
                                                                <Input placeholder="2020 - Present" {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <div className="md:col-span-2">
                                                    <FormField
                                                        control={form.control}
                                                        name={`experience.${index}.description`}
                                                        render={({ field }) => (
                                                            <FormItem>
                                                                <FormLabel>Description</FormLabel>
                                                                <FormControl>
                                                                    <Textarea
                                                                        placeholder="Brief description of your responsibilities and achievements"
                                                                        className="min-h-[100px]"
                                                                        {...field}
                                                                    />
                                                                </FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4">
                        <Link href={"/dashboard/users"}>
                            <Button
                                type="button"
                                variant="outline"
                            // onClick={() => navigate("/dashboard/organizations")}
                            >
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={isLoading || redirecting} >
                            {isLoading ? "Updating..." : "Update User"}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
};

export default UpdateUser;