"use client"

import { use, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { toast } from "react-hot-toast";
import { ArrowLeft, DollarSign } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fetchJobDetails, updateJob } from "@/actions/jobActions";
import { jobSchema } from "@/lib/zod";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useRouter } from "next/navigation";


const UpdateJob = ({ params }) => {

    const [isLoading, setIsLoading] = useState(false);
    const [redirecting, setRedirecting] = useState(false);
    const [job, setJob] = useState({});
    const [dataLoaded, setDataLoaded] = useState(false);


    const { data: session } = useSession();
    const router = useRouter();

    const { id } = use(params);

    const form = useForm({
        resolver: zodResolver(jobSchema),
        defaultValues: {
            title: "",
            organizationName: "",
            location: "",
            type: "",
            category: "",
            experienceLevel: "",
            salaryMin: "",
            salaryMax: "",
            description: "",
            requirements: "",
            benefits: "",
        },
    });

    const { reset } = form;

    useEffect(() => {

        const fetchSpecificJobDetails = async () => {
            try {
                const res = await fetchJobDetails(id);
                if (res?.success === true) {
                    reset(res?.data)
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
            fetchSpecificJobDetails();
        }
    }, [id, reset])



    const onSubmit = async (values) => {

        if (isLoading || redirecting) return;

        try {
            setIsLoading(true);
            const res = await updateJob(values, id);
            if (res?.success === true) {
                setRedirecting(true);
                router.push("/dashboard/jobs")
                toast.success(res?.message, { position: "bottom-right" })
            }


            setIsLoading(false);
        } catch (error) {
            console.error(error);
            toast.error(res?.mesage, { position: "bottom-right" })
            setIsLoading(false);
        }
    };

    // Sample options
    // const jobTypes = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Remote"];
    const jobTypes = ["Remote"];
    const categories = ["Engineering", "Design", "Product", "Marketing", "Sales", "Support", "HR", "Finance", "Data", "Content"];
    const experienceLevels = ["ENTRY", "MID", "SENIOR", "LEAD", "EXECUTIVE"];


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
                    <Link href={"/dashboard/jobs"} className="flex items-center">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Jobs
                    </Link>
                </Button>

                <h1 className="text-3xl font-bold tracking-tight">Update Job</h1>
                <p className="text-muted-foreground">
                    Update an existing job listing for applicants
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <CardDescription>
                                Enter the basic details about the job
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Job Title <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Senior Software Engineer"  {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="organizationName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Organization <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. TechCorp" {...field} readOnly />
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
                                                <Input placeholder="e.g. New York, NY or Remote" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Job Type <span className="text-red-500">*</span></FormLabel>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                {...field}
                                            >
                                                <option value="" disabled>Select job type</option>
                                                {jobTypes.map(type => (
                                                    <option key={type} value={type}>{type}</option>
                                                ))}
                                            </select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category <span className="text-red-500">*</span></FormLabel>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                {...field}
                                            >
                                                <option value="" disabled>Select category</option>
                                                {categories.map(category => (
                                                    <option key={category} value={category}>{category}</option>
                                                ))}
                                            </select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="experienceLevel"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Experience Level <span className="text-red-500">*</span></FormLabel>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                {...field}
                                            >
                                                <option value="" disabled>Select experience level</option>
                                                {experienceLevels.map(level => (
                                                    <option key={level} value={level}>{level}</option>
                                                ))}
                                            </select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="salaryMin"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Minimum Salary <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        type="number"
                                                        placeholder="50000"
                                                        className="pl-9"
                                                        {...field}
                                                        onChange={(e) => {
                                                            const value = e.target.value === "" ? undefined : parseInt(e.target.value);
                                                            field.onChange(value);
                                                        }}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="salaryMax"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Maximum Salary <span className="text-red-500">*</span></FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        type="number"
                                                        placeholder="80000"
                                                        className="pl-9"
                                                        {...field}
                                                        onChange={(e) => {
                                                            const value = e.target.value === "" ? undefined : parseInt(e.target.value);
                                                            field.onChange(value);
                                                        }}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Detailed Information</CardTitle>
                            <CardDescription>
                                Provide detailed information about the job
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Job Description <span className="text-red-500">*</span></FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Describe the role, responsibilities, and company..."
                                                rows={6}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Use bullet points starting with - for each description
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="requirements"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Requirements <span className="text-red-500">*</span></FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="List the skills, qualifications, and experience required..."
                                                rows={6}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Use bullet points starting with - for each requirement
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="benefits"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Benefits <span className="text-red-500">*</span></FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="List the benefits and perks offered with this position..."
                                                rows={6}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Use bullet points starting with - for each benefit
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-2">
                        <Link href={"/dashboard/jobs"}>
                            <Button
                                type="button"
                                variant="outline"
                            // onClick={() => navigate("/dashboard/organizations")}
                            >
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={isLoading || redirecting}>
                            {isLoading ? "Updating..." : "Update Job"}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
};

export default UpdateJob;