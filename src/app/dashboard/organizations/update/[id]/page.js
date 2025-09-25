"use client"

import { use, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "react-hot-toast";
import { ArrowLeft, Upload, Eye, EyeOff, Mail, Lock, User, Building2, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { organizationUpdateSchema } from "@/lib/zod";
import { getOrgDataForUpdate, updateOrganization } from "@/actions/organizationActions";
import Loader from "@/components/Loader";
import { useSession } from "next-auth/react";




const UpdateOrganization = ({ params }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [dataLoaded, setDataLoaded] = useState(false);
    const [redirecting, setRedirecting] = useState(false);


    const router = useRouter();
    const { id } = use(params);
    const { data: session } = useSession()

    const form = useForm({
        resolver: zodResolver(organizationUpdateSchema),
        defaultValues: {
            name: "",
            email: "",
            role: "",
            status: "",
            location: "",
            website: "",
            industry: "",
            description: "",
        },
    });
    const { reset } = form;

    useEffect(() => {

        const fetchSpecificOrganizationDetails = async () => {
            try {
                const res = await getOrgDataForUpdate(id);
                if (res?.success === true) {
                    const formattedData = formatOrganizationData(res?.data)
                    reset(formattedData)
                    setDataLoaded(true);

                } else {
                    toast.error(res?.message || "Failed to fetch user details", { position: "bottom-right" });
                }

            } catch (error) {
                console.error(error);
                toast.error(error, { position: "bottom-right" })
            }
        }
        if (id) {
            fetchSpecificOrganizationDetails();
        }
    }, [id, reset]);

    const formatOrganizationData = (org) => {
        return {
            id: org.id,
            name: org.name || "",
            email: org.user?.email || "",
            role: org.user?.role || "ORGANIZATION_OWNER",
            status: org.status || "ACTIVE",
            location: org.profile?.location || "",
            website: org.profile?.website || "",
            industry: org.profile?.industry || "",
            description: org.profile?.description || "",
        }
    }


    const onSubmit = async (data) => {

        if (isLoading || redirecting) return;


        try {
            setIsLoading(true);
            const res = await updateOrganization(id, data,);
            if (res?.success === true) {
                setRedirecting(true);
                router.push("/dashboard/organizations")
                toast.success(res?.message, { position: "bottom-right" })
            } else {
                toast.error(res?.message, { position: "bottom-right" })
            }

            setIsLoading(false);
        } catch (error) {
            console.error(error);
            toast.error(res?.message, { position: "bottom-right" })
            setIsLoading(false);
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

                <h1 className="text-3xl font-bold tracking-tight">Update Organization</h1>
                <p className="text-muted-foreground">
                    Update organization information
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <CardDescription>
                                Enter the organization basic information
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Organization Name <span className="text-red-500">*</span></FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Building2 className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                        <Input placeholder="Acme Inc." className="pl-10" {...field} />
                                                    </div>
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
                                                    <div className="relative">
                                                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                        <Input placeholder="Email address" type="email" className="pl-10" {...field} readOnly />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormField
                                        control={form.control}
                                        name="role"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Role <span className="text-red-500">*</span></FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                >
                                                    <FormControl className="w-full">
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select role" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="ORGANIZATION_OWNER">Organization</SelectItem>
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
                                            <FormItem >
                                                <FormLabel>Status <span className="text-red-500">*</span></FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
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
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Organization Details</CardTitle>
                            <CardDescription>
                                Enter the information about your organization
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormField
                                        control={form.control}
                                        name="location"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
                                                <FormControl>
                                                    <Input placeholder="New York, NY" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="website"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Website</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="https://example.com" {...field} />
                                                </FormControl>
                                                <FormDescription>
                                                    {/* Enter the full URL including https:// */}
                                                </FormDescription>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="industry"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Industry <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Input placeholder="Technology" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* <div className="space-y-2">
                                    <FormLabel>Organization Logo</FormLabel>
                                    <div className="flex items-center justify-center w-full">
                                        <label
                                            htmlFor="dropzone-file"
                                            className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                                        >
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-8 h-8 mb-3 text-gray-500" />
                                                <p className="mb-2 text-sm text-gray-500">
                                                    <span className="font-semibold">Click to upload</span>{" "}
                                                    or drag and drop
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    SVG, PNG, JPG (MAX. 800x400px)
                                                </p>
                                            </div>
                                            <input
                                                id="dropzone-file"
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                            />
                                        </label>
                                    </div>
                                </div> */}

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Describe your organization..."
                                                    rows={5}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                        </CardContent>
                    </Card>
                    <div className="flex justify-end gap-2">
                        <Link href={"/dashboard/organizations"}>
                            <Button
                                type="button"
                                variant="outline"
                            // onClick={() => navigate("/dashboard/organizations")}
                            >
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={isLoading || redirecting}>
                            {isLoading ? "Updating..." : "Update Organization"}
                        </Button>
                    </div>

                </form>
            </Form>
        </div>
    );
};

export default UpdateOrganization;