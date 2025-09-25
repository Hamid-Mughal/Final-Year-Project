"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "react-hot-toast"
import {
  CheckCircle, ChevronRight, FileText, Upload, X, Plus,
  Minus
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import PhoneNumberInput from "@/components/common/PhoneNumberInput";
import { ProfileCompletionSchema } from "@/lib/zod";
import { useSession } from "next-auth/react";
import { checkProfileCompletionByRole, completeUserProfile } from "@/actions/profileActions";
import { useRouter } from "next/navigation";
import Loader from "@/components/Loader";
import ResumeUploader from "@/components/common/UploadSection";
import { deleteUnsavedFile, storeUnsavedFileInSession } from "@/actions/uploadActions";
import { Separator } from "@/components/ui/separator";

// Define form validation schema



const ProfileCompletion = () => {

  const [dataLoaded, setDataLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(25);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeKey, setResumeKey] = useState("");


  // Form definition
  const form = useForm({
    resolver: zodResolver(ProfileCompletionSchema),
    defaultValues: {
      phone: "",
      location: "",
      headline: "",
      githubUrl: "",
      linkedInUrl: "",
      personalWebsite: "",
      bio: "",
      skills: [],
      education: [{ degree: "", institution: "", year: "" }],
      experience: [{ title: "", company: "", duration: "", description: "" }],
    },
  });

  const { data: session, update } = useSession();
  const router = useRouter();

  // Steps configuration
  const steps = [
    { id: 1, title: "Personal Information" },
    { id: 2, title: "Professional Details" },
    { id: 3, title: "Skills & Experience" },
    { id: 4, title: "Resume & Finish" }
  ];

  useEffect(() => {

    const profileChecking = async () => {
      const res = await checkProfileCompletionByRole();
      if (res.success) {
        if (res?.data?.profile?.isProfileCompleted) {
          router.push("/profile")
        } else {
          setDataLoaded(true)
        }
      }
    }

    if (session?.user) profileChecking();

  }, [session,router])

  // Handle form submission
  const onSubmit = async (data) => {


    if (activeStep < 4) {
      setActiveStep(activeStep + 1);
      setCompletionPercentage((activeStep + 1) * 25);
    } else {
      try {

        if (!resumeUrl || !resumeKey) {
          toast.error("Please upload your resume before completing your profile.");
          return;
        }

        setIsLoading(true);
        const res = await completeUserProfile(data, resumeUrl, resumeKey);
        if (res?.success === true) {
          toast.success(res?.message, { position: "bottom-right" });
          setIsLoading(false)
          router.push("/profile")
        } else {
          toast.error(res?.message, { position: "bottom-right" });
        }
      } catch (error) {
        console.error('Update error:', error);
        toast.error("Error updating user profile", { position: "bottom-right" });
      } finally {
        setIsLoading(false);
      }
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

  // Handle next step
  const handleNextStep = () => {
    form.trigger(activeStep === 1
      ? ["phone", "location", "headline", "bio"]
      : activeStep === 2
        ? ["githubUrl", "linkedInUrl", "personalWebsite"]
        : ["skills", "education", "experience"]
    ).then((valid) => {
      if (valid) {
        setActiveStep(activeStep + 1);
        setCompletionPercentage((activeStep + 1) * 25);
      }
    });
  };

  // Handle previous step
  const handlePrevStep = () => {
    setActiveStep(activeStep - 1);
    setCompletionPercentage((activeStep - 1) * 25);
  };

  // Handle adding a skill
  const addSkill = () => {
    if (skillInput.trim() && !form.getValues().skills.includes(skillInput)) {
      form.setValue("skills", [...form.getValues().skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  // Handle removing a skill
  const removeSkill = (skill) => {
    form.setValue(
      "skills",
      form.getValues().skills.filter((s) => s !== skill)
    );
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




  if (!dataLoaded) {
    return (
      <Loader />
    );
  }


  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Complete Your Profile</h1>
            <p className="text-gray-600 mb-6">
              Lets set up your profile to help you find the perfect job opportunities.
            </p>

            {/* Progress indicator */}
            <div className="mb-2">
              <div className="flex justify-between text-sm text-gray-500 mb-1">
                <span>Just started</span>
                <span>{completionPercentage}% completed</span>
              </div>
              <Progress value={completionPercentage} className="h-2" />
            </div>

            {/* Steps indicator */}
            <div className="flex justify-between mt-8 mb-6">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex-1 text-center relative ${step.id < activeStep ? 'text-green-600' :
                    step.id === activeStep ? 'text-blue-600 font-medium' : 'text-gray-400'
                    }`}
                >
                  <div className="flex items-center justify-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${step.id < activeStep ? 'bg-green-100 text-green-600 border border-green-600' :
                        step.id === activeStep ? 'bg-blue-100 text-blue-600 border border-blue-600' :
                          'bg-gray-100 text-gray-400 border border-gray-300'
                        }`}
                    >
                      {step.id < activeStep ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <span>{step.id}</span>
                      )}
                    </div>
                  </div>

                  <div className="hidden sm:block text-xs mt-1">{step.title}</div>

                  {step.id < steps.length && (
                    <div className={`absolute top-4 left-0 right-0 flex items-center justify-center`}>
                      <div className={`h-[2px] w-full ${step.id < activeStep ? 'bg-green-500' : 'bg-gray-200'
                        }`} style={{ margin: '0 50%' }}></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Card className="mb-8 shadow-md">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardHeader>
                  <CardTitle>
                    {steps.find(step => step.id === activeStep)?.title}
                  </CardTitle>
                  <CardDescription className={"py-1"}>
                    {activeStep === 1 && "Enter your personal details to get started"}
                    {activeStep === 2 && "Tell us about your professional background"}
                    {activeStep === 3 && "Add your skills and educational background"}
                    {activeStep === 4 && "Upload your resume and complete your profile"}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Step 1: Personal Information */}
                  {activeStep === 1 && (
                    <div className="space-y-4">

                      <FormField
                        control={form.control}
                        name="headline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>HeadLine <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <PhoneNumberInput form={form} />

                        <FormField
                          control={form.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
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
                              <Textarea rows={4} {...field} />
                            </FormControl>
                            <FormDescription className={"mb-3"}>
                              Brief description about yourself (max 500 characters)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 2: Professional Details */}
                  {activeStep === 2 && (
                    <div className="space-y-4">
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
                          <FormItem className="mb-3">
                            <FormLabel>Personal Website</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 3: Skills & Experience */}
                  {activeStep === 3 && (
                    <div className="space-y-6">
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
                              {form.watch("skills")?.map((skill, index) => (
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
                      <Card className={"mb-3"}>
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
                  )}

                  {/* Step 4: Resume & Finish */}
                  {activeStep === 4 && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-base font-medium mb-2">Upload Resume</h3>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center">
                          {fileUploaded ? (
                            <div className="text-center">
                              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 rounded-full bg-green-100">
                                <CheckCircle className="h-6 w-6 text-green-600" />
                              </div>
                              <p className="text-xs text-gray-500 mt-1">File uploaded successfully</p>
                              <Button
                                type="button"
                                variant="outline"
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
                              {/* <p className="mb-2 text-sm font-medium">Click to upload or drag and drop</p>
                              <p className="text-xs text-gray-500 mb-4">PDF, DOCX or RTF (MAX. 4MB)</p> */}
                              {/* <Button asChild variant="outline" size="sm">
                                <label className="cursor-pointer">
                                  Browse Files
                                  <input
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileUpload}
                                    accept=".pdf,.docx,.rtf"
                                  />
                                </label>
                              </Button> */}

                              <ResumeUploader onUpload={handleUploadComplete} />

                            </>
                          )}
                        </div>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg mb-3">
                        <h3 className="text-base font-medium mb-2 flex items-center">
                          <FileText className="h-5 w-5 mr-2 text-blue-600" />
                          Profile Completion
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                          You are all set! After submitting, you will be redirected to your profile page where you can view and edit your information anytime.
                        </p>
                        <div className="flex items-center">
                          <div className="flex-1">
                            <Progress value={100} className="h-2" />
                          </div>
                          <span className="ml-4 text-sm font-medium">100%</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* {activeStep === 4 && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-base font-medium mb-2">Upload Resume</h3>
                        {resumeUrl ? (
                          <div className="text-center space-y-2">
                            <p className="text-sm font-medium">Resume uploaded successfully</p>
                            <p className="text-xs text-gray-500">{resumeUrl}</p>
                            <Button variant="outline" size="sm" onClick={() => {
                              setResumeUrl("");
                              setResumeKey("");
                            }}>
                              Remove Resume
                            </Button>
                          </div>
                        ) : (
                          <ResumeUploader onUpload={({ url, key }) => {
                            setResumeUrl(url);
                            setResumeKey(key);
                          }} />
                        )}
                      </div>
                    </div>
                  )} */}
                </CardContent>

                <CardFooter className="flex justify-between border-t pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    disabled={activeStep === 1}
                  >
                    Back
                  </Button>

                  {activeStep < 4 ? (
                    <Button type="button" onClick={handleNextStep}>
                      Continue
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="submit" disabled={isLoading || !resumeUrl}>
                      {isLoading ? "Completing..." : "Complete Profile"}
                    </Button>
                  )}
                </CardFooter>
              </form>
            </Form>
          </Card>

          <div className="text-center text-sm text-gray-500">
            <p>
              Already have a complete profile?{" "}
              <Link href="/" className="text-blue-600 hover:underline">
                Go to Home Page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCompletion;
