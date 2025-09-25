"use client"

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast"
import { Building, MapPin, Globe, Phone, Mail, FileText, ArrowRight, CheckCircle } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { OrganizationProfileCompletionSchema } from "@/lib/zod";
import { useRouter } from "next/navigation";
import { checkProfileCompletionByRole, completeOrganizationProfile } from "@/actions/profileActions";
import { useSession } from "next-auth/react";
import Loader from "@/components/Loader";



const OrganizationProfileCompletion = () => {

  const [dataLoaded, setDataLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);


  const router = useRouter();
  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(OrganizationProfileCompletionSchema),
    defaultValues: {
      industry: "",
      description: "",
      location: "",
      website: "",
    },
  });


  useEffect(() => {

    const profileChecking = async () => {
      const res = await checkProfileCompletionByRole();
      if (res.success) {
        if (res?.data?.profile?.isProfileCompleted) {
          router.push("/dashboard/organizations/profile")
        } else {
          setDataLoaded(true)
        }
      }
    }

    if (session?.user) profileChecking();

  }, [session,router]);



  const onSubmit = async (values) => {
    try {
      setIsLoading(true);
      const res = await completeOrganizationProfile(values);
      if (res?.success === true) {
        toast.success(res?.message, { position: "bottom-right" });
        setIsLoading(false)
        router.push("/dashboard/organizations/profile")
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

  const updateProgress = (currentStep) => {
    const totalSteps = 3;
    setProgress((currentStep / totalSteps) * 100);
  };

  const nextStep = () => {
    setStep(step + 1);
    updateProgress(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
    updateProgress(step - 1);
  };


  // Show loading state while data is being fetched
  if (!dataLoaded) {
    return (
      <Loader />
    );
  }



  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-3xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Complete Your Organization Profile</CardTitle>
            <CardDescription>
              Tell us about your organization to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-8">
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between mt-2 text-sm text-gray-500">
                <span>Basic Info</span>
                <span>Contact Details</span>
                <span>Review</span>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-4">

                    <FormField
                      control={form.control}
                      name="industry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Industry <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <div className="relative">
                              <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Textarea className="pl-9 min-h-[100px]" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />


                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input className="pl-9" {...field} />
                            </div>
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
                            <div className="relative">
                              <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input className="pl-9" {...field} placeholder="https://" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="rounded-lg border p-4">
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Industry</span>
                          <span className="font-medium">{form.getValues("industry")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Location</span>
                          <span className="font-medium">{form.getValues("location")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Website</span>
                          <span className="font-medium">{form.getValues("website")}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Description</span>
                          <p className="mt-1">{form.getValues("description")}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Your profile is ready to be submitted</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-4 border-t">
                  {step > 1 && (
                    <Button type="button" variant="outline" onClick={prevStep}>
                      Back
                    </Button>
                  )}
                  {step < 3 ? (
                    <Button type="button" className="ml-auto" onClick={nextStep}>
                      Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="button" onClick={form.handleSubmit(onSubmit)} className="ml-auto" disabled={isLoading}>
                      {isLoading ? "Completing..." : "Complete Profile"}
                      <CheckCircle className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrganizationProfileCompletion;
