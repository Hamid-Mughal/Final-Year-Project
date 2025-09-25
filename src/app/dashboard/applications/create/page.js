"use client"

import { useEffect, useState } from "react";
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
import { ArrowLeft, CheckCircle, FileUp, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getJobsByRole } from "@/actions/jobActions";
import { useSession } from "next-auth/react";
import { applicationSchema } from "@/lib/zod";
import { createApplication } from "@/actions/applicationsActions";
import PhoneNumberInput from "@/components/common/PhoneNumberInput";
import Loader from "@/components/Loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ResumeUploader from "@/components/common/UploadSection";
import { deleteUnsavedFile, storeUnsavedFileInSession } from "@/actions/uploadActions";



// Sample jobs data
// const jobs = [
//   { id: "1", title: "Senior Software Engineer", organization: "TechCorp" },
//   { id: "2", title: "UX Designer", organization: "DesignHub" },
//   { id: "3", title: "Product Manager", organization: "InnovateCo" },
//   { id: "4", title: "Marketing Specialist", organization: "GrowthInc" },
//   { id: "5", title: "DevOps Engineer", organization: "CloudTech" },
// ];

const CreateApplication = () => {


  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeKey, setResumeKey] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);



  const { data: session, update } = useSession();
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      name: "",
      email: "",
      // phone: "",
      jobId: "",
      coverLetter: "",
      // notes: "",
    },
  });


  useEffect(() => {

    const fetchJobs = async () => {

      const res = await getJobsByRole();
      if (res.success === true) {
        let fetchedJobs = await res?.data?.jobs;
        setJobs(fetchedJobs);
        setDataLoaded(true)
      }

    }
    if (session?.user) fetchJobs();


  }, [session])



  const onSubmit = async (values) => {

    if (isLoading || redirecting) return;

    try {

      if (!resumeUrl || !resumeKey) {
        toast.error("Please Upload Resume for application.", { position: "bottom-right" });
        return;
      }

      setIsLoading(true);
      const res = await createApplication(values, resumeUrl, resumeKey);

      if (res?.success === true) {
        setRedirecting(true);
        router.push("/dashboard/applications")
        toast.success(res?.message, { position: "bottom-right" })
      } else {
        toast.error(res?.message, { position: "bottom-right" })
      }

      setIsLoading(false);
    } catch (error) {
      console.error(error);
      toast.error(res?.mesage, { position: "bottom-right" })
      setIsLoading(false);
    }

  };


  const handleRemoveFile = async () => {

    if (!resumeKey) {
      console.log("No resume key")
      return
    }

    const res = await deleteUnsavedFile(resumeKey);

    if (res.success) {
      setFileUploaded(false);
      setResumeUrl("");
      setResumeKey("");
      toast.success(res.message, { position: "bottom-right" })
    } else {
      toast.error(res.message, { position: "bottom-right" })
    }
  }

  const handleUploadComplete = async ({ url, key }) => {

    setResumeUrl(url);
    setResumeKey(key);
    setFileUploaded(true);

    // This is the crucial security step
    const storeResult = await storeUnsavedFileInSession(key);

    // Also update the client session state so it's in sync
    if (storeResult.success) {
      await update({ tempFileKey: key });
    }
  };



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
          <Link href={"/dashboard/applications"} className="flex items-center">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Applications
          </Link>
        </Button>

        <h1 className="text-3xl font-bold tracking-tight">Create Application</h1>
        <p className="text-muted-foreground">
          Submit a new application on behalf of a candidate
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Candidate Information</CardTitle>
              <CardDescription>
                Enter the personal details of candidate
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      <FormLabel>Email Address <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="john.doe@example.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Phone number input with country code */}
                {/* <PhoneNumberInput form={form} /> */}

              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
              <CardDescription>
                Select a job and upload application materials
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="jobId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Position <span className="text-red-500">*</span></FormLabel>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      {...field}
                    >
                      <option value="" disabled>Select a job</option>
                      {jobs.map(job => (
                        <option key={job.id} value={job.id}>
                          {job.title} at {job.organizationName}
                        </option>
                      ))}
                    </select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* <div className="space-y-2">
                <FormLabel>Resume *</FormLabel>
                <div className="flex items-center justify-center w-full">
                  <label
                    htmlFor="dropzone-resume"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <FileUp className="w-8 h-8 mb-3 text-gray-500" />
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">
                          {resumeFile ? `Selected: ${resumeFile.name}` : "Click to upload resume"}
                        </span>
                      </p>
                      <p className="text-xs text-gray-500">
                        PDF, DOC, or DOCX (MAX. 10MB)
                      </p>
                    </div>
                    <input
                      id="dropzone-resume"
                      type="file"
                      className="hidden"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeChange}
                    />
                  </label>
                </div>
                {!resumeFile && (
                  <p className="text-sm text-destructive mt-1">
                    Resume is required
                  </p>
                )}
              </div> */}

              <div>
                <h3 className="text-base font-medium mb-2">Upload Resume <span className="text-red-500">*</span></h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center">
                  {fileUploaded ? (
                    <div className="text-center">
                      <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 rounded-full bg-green-100">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                      {/* <p className="text-sm font-medium">{fileName}</p> */}
                      <p className="text-xs text-gray-500 mt-1">File uploaded successfully</p>
                      <Button
                        variant="outline"
                        type="button"
                        size="sm"
                        className="mt-3"
                        onClick={handleRemoveFile}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-center w-12 h-12 mb-3 rounded-full bg-blue-50">
                        <Upload className="h-6 w-6 text-blue-600" />
                      </div>
                      <ResumeUploader onUpload={handleUploadComplete}/>

                    </>
                  )}
                </div>
              </div>

              <FormField
                control={form.control}
                name="coverLetter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cover Letter</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste the cover letter content here (optional)..."
                        rows={6}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      You can paste the content or upload as part of the resume document
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add any additional notes or comments about this application..."
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Link href={"/dashboard/applications"}>
              <Button
                type="button"
                variant="outline"
              // onClick={() => navigate("/dashboard/organizations")}
              >
                Cancel
              </Button>
            </Link>
            {/* <Button type="submit" disabled={isLoading || !resumeFile}> */}
            <Button type="submit" disabled={isLoading || redirecting || !resumeUrl}>
              {isLoading ? "Creating..." : "Create Application"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default CreateApplication;