"use client"
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Mail, Lock, Building2, ShieldCheck, BadgeDollarSign } from "lucide-react";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { adminSignInSchema, candidateSignInSchema, organizationSignInSchema, } from "@/lib/zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { handleCredentialsSignin } from "@/actions/authActions";
import { getSession } from "next-auth/react";
import { useAuth } from "@/contexts/AuthContext";
import ErrorMessage from "@/components/error-message";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState("")

  const router = useRouter();
  const { dispatch } = useAuth();


  const form = useForm({
    resolver: zodResolver(candidateSignInSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });
  
  const organizationForm = useForm({
    resolver: zodResolver(organizationSignInSchema),
    defaultValues: {
      email: "",
      password: "",
      taxId: "",
    }
  });


  const adminForm = useForm({
    resolver: zodResolver(adminSignInSchema),
    defaultValues: {
      email: "",
      password: "",
      accessCode: "",
    }
  });



  const defaultTab = 'candidate';

  const handleSubmit = async (data, type) => {

    setIsLoading(true);
    try {
      const result = await handleCredentialsSignin({ ...data, type });
      
      if (result?.message) {
      
        console.log("Error:", result.message);
        toast.error(result.message, { position: "bottom-right" })
        setIsLoading(false)
        return;
      } 
      
      if (result?.success === true) {
        
        const session = await getSession();
        if (session?.user) {
          dispatch({ type: "LOGIN", payload: session.user }); 
        }
        setIsLoading(false);
        toast.success("Login successful", { position: "bottom-right" })
        switch (type) {
          case "ADMIN":
            router.push("/dashboard")
            break;
          case "ORGANIZATION_OWNER":
            router.push("/dashboard")
            break;
          case "CANDIDATE":
            router.push("/")
            break;
        }

      }


    } catch (error) {
      console.log("An unexpected error occurred. Please try again.");
      console.error(error);
      setIsLoading(false)
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/4 left-1/5 w-64 h-64 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/3 left-1/3 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mb-8 text-center relative z-10"
      >
        <Link href="/" className="inline-flex items-center">
          {/* <img src="/placeholder.svg" alt="Logo" className="h-10 w-10" /> */}
          <span className="ml-2 text-2xl font-bold text-gray-900">GetRemotely</span>
        </Link>
        <p className="mt-2 text-gray-600">Sign in to your account</p>
      </motion.div>

      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="w-full shadow-lg border-0">
          <Tabs defaultValue={defaultTab} className="w-full">
            <CardHeader>
              <CardTitle className="text-2xl text-center mb-2">Login</CardTitle>
              <CardDescription className="text-center mb-4">Enter your credentials to access your account</CardDescription>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="candidate">Candidate</TabsTrigger>
                <TabsTrigger value="organization">Organization</TabsTrigger>
                <TabsTrigger value="admin">Admin</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent>
              {globalError && <ErrorMessage error={globalError} />}

              {/* Candidate Login Form */}
              <TabsContent value="candidate">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit((data) => handleSubmit(data, "CANDIDATE"))}>
                    <motion.div
                      variants={container}
                      initial="hidden"
                      animate="show"
                      className="space-y-4"
                    >
                      <motion.div variants={item}>
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email <span className="text-red-500">*</span></FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Email address"
                                    type="email"
                                    className="pl-10"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <FormField
                          control={form.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center justify-between">
                                <FormLabel>Password <span className="text-red-500">*</span></FormLabel>
                                <Link href="/auth/forgot-password" className="text-xs text-blue-600 hover:underline">
                                  Forgot password?
                                </Link>
                              </div>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Password"
                                    type={showPassword ? "text" : "password"}
                                    className="pl-10 pr-10"
                                    {...field}
                                  />
                                  <button
                                    type="button"
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                    onClick={() => setShowPassword(!showPassword)}
                                  >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <Button
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          disabled={isLoading}
                        >
                          {isLoading ? "Logging in..." : "Login as Candidate"}
                        </Button>
                      </motion.div>
                    </motion.div>
                  </form>
                </Form>
              </TabsContent>

              {/* Organization Login Form */}
              <TabsContent value="organization">
                <Form {...organizationForm}>
                  <form onSubmit={organizationForm.handleSubmit((data) => handleSubmit(data, "ORGANIZATION_OWNER"))}>
                    <motion.div
                      variants={container}
                      initial="hidden"
                      animate="show"
                      className="space-y-4"
                    >
                      <motion.div variants={item}>
                        <FormField
                          control={organizationForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Business Email <span className="text-red-500">*</span></FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Business email"
                                    type="email"
                                    className="pl-10"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <FormField
                          control={organizationForm.control}
                          name="taxId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tax ID <span className="text-red-500">*</span></FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <BadgeDollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Tax ID"
                                    className="pl-10"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <FormField
                          control={organizationForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center justify-between">
                                <FormLabel>Password <span className="text-red-500">*</span></FormLabel>
                                <Link href="/forgot-password?type=organization" className="text-xs text-blue-600 hover:underline">
                                  Forgot password?
                                </Link>
                              </div>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Password"
                                    type={showPassword ? "text" : "password"}
                                    className="pl-10 pr-10"
                                    {...field}
                                  />
                                  <button
                                    type="button"
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                    onClick={() => setShowPassword(!showPassword)}
                                  >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <Button
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          disabled={isLoading}
                        >
                          {isLoading ? "Logging in..." : "Login as Organization"}
                        </Button>
                      </motion.div>
                    </motion.div>
                  </form>
                </Form>
              </TabsContent>


              {/* Admin Login Form */}
              <TabsContent value="admin">
                <Form {...adminForm}>
                  <form onSubmit={adminForm.handleSubmit((data) => handleSubmit(data, "ADMIN"))}>
                    <motion.div
                      variants={container}
                      initial="hidden"
                      animate="show"
                      className="space-y-4"
                    >
                      <motion.div variants={item}>
                        <FormField
                          control={adminForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Admin Email <span className="text-red-500">*</span></FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Admin email"
                                    type="email"
                                    className="pl-10"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <FormField
                          control={adminForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center justify-between">
                                <FormLabel>Password <span className="text-red-500">*</span></FormLabel>
                                <Link href="/forgot-password?type=admin" className="text-xs text-blue-600 hover:underline">
                                  Forgot password?
                                </Link>
                              </div>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Password"
                                    type={showPassword ? "text" : "password"}
                                    className="pl-10 pr-10"
                                    {...field}
                                  />
                                  <button
                                    type="button"
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                                    onClick={() => setShowPassword(!showPassword)}
                                  >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <FormField
                          control={adminForm.control}
                          name="accessCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Admin Security Code <span className="text-red-500">*</span></FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input
                                    placeholder="Security code"
                                    className="pl-10"
                                    {...field}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={item}>
                        <Button
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          disabled={isLoading}
                        >
                          {isLoading ? "Logging in..." : "Login as Admin"}
                        </Button>
                      </motion.div>
                    </motion.div>
                  </form>
                </Form>
              </TabsContent>

            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              {/* <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <Button variant="outline" type="button" className="hover:bg-gray-50 transition-all duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    <path d="M1 1h22v22H1z" fill="none" />
                  </svg>
                  Google
                </Button>
                <Button variant="outline" type="button" className="hover:bg-gray-50 transition-all duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" fill="#1877F2" />
                  </svg>
                  Facebook
                </Button>
              </div> */}

              <div className="text-center w-full mt-4">
                <p className="text-sm text-gray-600">
                  Do not have an account?{" "}
                  <Link href="/auth/signup" className="text-blue-600 hover:underline font-medium">
                    Sign up
                  </Link>
                </p>
              </div>
            </CardFooter>
          </Tabs>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;