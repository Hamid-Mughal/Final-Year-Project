"use client"

import { useEffect, useState, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Camera,
  Briefcase,
  MapPin,
  Mail,
  Phone,
  Github,
  Linkedin,
  Globe,
  X,
  Plus,
  Minus,
  FileText,
  Upload
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatPhoneNumberIntl } from "react-phone-number-input";
import { Separator } from "@/components/ui/separator";
import PhoneNumberInput from "@/components/common/PhoneNumberInput";
import { candidateUpdateOwnProfileSchema } from "@/lib/zod";
import { deleteResumeFileFromProfile, updateUserProfileData } from "@/actions/profileActions";
import { deleteUnsavedFile, storeUnsavedFileInSession } from "@/actions/uploadActions";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ResumeUploader from "@/components/common/UploadSection";

// Sample user data
// const userData = {
//   fullName: "John Doe",
//   email: "john.doe@example.com",
//   phone: "+1 (555) 123-4567",
//   location: "New York, NY",
//   jobTitle: "Senior Software Engineer",
//   bio: "Experienced software engineer with a passion for building innovative web applications. Skilled in React, TypeScript, and Node.js with a focus on creating performant and accessible user interfaces.",
//   github: "https://github.com/johndoe",
//   linkedin: "https://linkedin.com/in/johndoe",
//   website: "https://johndoe.dev",
//   avatar: "https://github.com/shadcn.png",
//   skills: ["React", "TypeScript", "Node.js", "GraphQL", "UI/UX", "TailwindCSS", "Next.js"],
// };

const ProfileInfo = ({ userData }) => {


  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeKey, setResumeKey] = useState("");

  const originalFileKey = useRef(null);
  const { data: session, update } = useSession();
  const router = useRouter()


  useEffect(() => {
    const initialKey = userData?.resumeKey || null;
    setResumeUrl(userData?.resumeUrl || null);
    setResumeKey(initialKey);
    originalFileKey.current = initialKey; // Store the initial key
    if (initialKey) {
      setFileUploaded(true);
    }
  }, []);



  const handleRemoveFile = async () => {
    // We don't need to read from state here. The key is in originalFileKey or a new upload.
    // Let's first decide which key to delete.
    let keyToDelete = null;
    let isOriginalFile = false;

    // Is the file we see on screen the same as the one we started with?
    // We check against the ref, which is our stable source of truth.
    if (resumeKey === originalFileKey.current && originalFileKey.current !== null) {
      keyToDelete = originalFileKey.current;
      isOriginalFile = true;
    } else {
      // If it's not the original file, it must be a new one held in the state.
      keyToDelete = resumeKey;
      isOriginalFile = false;
    }
    if (!keyToDelete) {
      console.error("Aborting: Could not determine a file key to delete.");
      return;
    }

    let result;

    // Now the logic is much clearer
    if (isOriginalFile) {
      result = await deleteResumeFileFromProfile(keyToDelete);
    } else {
      result = await deleteUnsavedFile(keyToDelete);
    }

    // The rest of your function is perfect
    if (result.success) {
      toast.success(result.message, { position: "bottom-right" });
      setFileUploaded(false);
      setResumeUrl(null);
      setResumeKey(null);
      // If we deleted the original file, clear the ref.
      if (isOriginalFile) {
        originalFileKey.current = null;
      }
    } else {
      toast.error(result.message, { position: "bottom-right" });
    }
  };


  // 5. CREATE THE UPLOAD HANDLER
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


  const form = useForm({
    resolver: zodResolver(candidateUpdateOwnProfileSchema),
    defaultValues: {
      name: "",
      email: "",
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

  const onSubmit = async (data) => {
    try {

      if (!resumeUrl && !resumeKey) {
        toast.success("Your resume has been removed. Upload a new one to stay visible to recruiters.", { position: "bottom-right" });
      }

      setIsLoading(true);
      const res = await updateUserProfileData(data, session?.user?.id, resumeUrl, resumeKey,);
      if (res?.success === true) {
        toast.success(res?.message || "Profile updated successfully", { position: "bottom-right" });

        //  Refresh the session data without re-authentication
        await update({
          name: data.name,
        });

        setIsEditing(false)
        router.refresh();

      } else {
        toast.error(res?.message, { position: "bottom-right" });
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error("Error updating user profile", { position: "bottom-right" });
      setIsEditing(false)
    } finally {
      setIsLoading(false);
    }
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


  const startEditing = () => {
    setIsEditing(!isEditing);
    form.reset(userData)
  }


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarImage src={userData.avatar} alt={userData.name} />
              <AvatarFallback className="text-lg">{userData.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
            </Avatar>
            {/* <Button
              size="icon"
              className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground shadow"
              onClick={() => toast({
                title: "Feature not available",
                description: "Image upload is not available in this demo.",
              })}
            >
              <Camera className="h-4 w-4" />
            </Button> */}
          </div>
          <div className="space-y-1 flex-1">
            <CardTitle className="text-2xl">{userData?.name}</CardTitle>
            <CardDescription className="flex flex-col sm:flex-row gap-y-1 gap-x-4 text-sm">
              <span className="flex items-center">
                <Briefcase className="mr-1 h-4 w-4" />
                {userData.headline}
              </span>
              <span className="flex items-center">
                <MapPin className="mr-1 h-4 w-4" />
                {userData.location}
              </span>
            </CardDescription>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <a
                href={userData.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-gray-500 hover:text-gray-700"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={userData.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-gray-500 hover:text-gray-700"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={userData.personalWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-gray-500 hover:text-gray-700"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>
          {userData?.isProfileCompleted ? <Button onClick={() => startEditing()}>
            {isEditing ? "Cancel" : "Edit Profile"}
          </Button> : <Link href={"/profileCompletion"}>
            <Button>
              Complete Profile
            </Button>
          </Link>
          }

        </CardHeader>
        <CardContent>
          {isEditing ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input {...field} />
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
                          <Input type="email" {...field} readOnly />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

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

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Textarea rows={4} {...field} />
                      </FormControl>
                      <FormDescription>
                        Brief description about yourself (max 500 characters)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                {fileUploaded ? <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Application Documents
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">Resume</p>
                          <p className="text-sm text-muted-foreground">PDF • Uploaded </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" type="button" onClick={handleRemoveFile}>
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card> : <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center">

                  <div className="flex items-center justify-center w-12 h-12 mb-3 rounded-full bg-blue-50">
                    <Upload className="h-6 w-6 text-blue-600" />
                  </div>
                  <ResumeUploader onUpload={handleUploadComplete} />

                </div>}


                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <div className="space-y-6">
              {userData?.isProfileCompleted && <>
                <div>
                  <h3 className="text-lg font-medium">About</h3>
                  <p className="mt-2 text-gray-700">{userData.bio}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                  <div>
                    <h3 className="text-lg font-medium">Contact Information</h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span>{userData.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span>{formatPhoneNumberIntl(userData.phone)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span>{userData.location}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium">Skills</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {userData?.skills?.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <h3 className="text-lg font-semibold">Work Experience</h3>
                {userData?.experience?.map((exp, index) => (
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

                <h3 className="text-lg font-semibold">Education</h3>
                {userData?.education?.map((edu, index) => (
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

                {userData?.resumeUrl && <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Application Documents
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">Resume</p>
                          <p className="text-sm text-muted-foreground">PDF • Uploaded </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <a href={userData?.resumeUrl} target="_blank" rel="noopener noreferrer">View</a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>}



                {/* <div>
                <h3 className="text-lg font-medium">Social Links</h3>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a
                    href={userData.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <Github className="h-4 w-4" />
                    <span>Github Profile</span>
                  </a>
                  <a
                    href={userData.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn Profile</span>
                  </a>
                  <a
                    href={userData.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Personal Website</span>
                  </a>
                </div>
              </div> */}

              </>}

            </div>

          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileInfo;
