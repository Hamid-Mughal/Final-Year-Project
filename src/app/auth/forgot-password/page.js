"use client"

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Mail, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { requestPasswordReset } from "@/actions/authActions";
import { forgotPasswordSchema } from "@/lib/zod";
import { useRouter } from "next/navigation";



const ForgotPassword = () => {

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [userType, setUserType] = useState("candidate");

  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values) => {

    setIsSubmitting(true);
    try {

      const res = await requestPasswordReset(values);
      if (res?.success) {
        toast.success(res?.message, { position: "bottom-right" });
        setIsSuccess(true);
      } else {
        toast.error(res?.message, { position: "bottom-right" });
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false)
    }

  };


  const handleClick = () => {
    localStorage.setItem("otpFlowAllowed", "true");
    router.push(`/auth/reset-password?email=${encodeURIComponent(form.getValues("email"))}`);
  }


  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8 pt-20">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md"
        >
          <motion.div
            variants={itemVariants}
            className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100"
          >
            {!isSuccess ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="h-8 w-8 text-blue-600" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">Forgot Password</h1>
                  <p className="text-gray-600 mt-2">
                    Enter your email and we will send you an OTP to reset your password
                  </p>
                </div>

                <div className="flex justify-center space-x-3 mb-6">
                  <Button
                    variant={userType === "candidate" ? "default" : "outline"}
                    className={userType === "candidate" ? "bg-blue-600 hover:bg-blue-700" : ""}
                    onClick={() => setUserType("candidate")}
                  >
                    Candidate
                  </Button>
                  <Button
                    variant={userType === "organization" ? "default" : "outline"}
                    className={userType === "organization" ? "bg-blue-600 hover:bg-blue-700" : ""}
                    onClick={() => setUserType("organization")}
                  >
                    Organization
                  </Button>
                  <Button
                    variant={userType === "admin" ? "default" : "outline"}
                    className={userType === "admin" ? "bg-blue-600 hover:bg-blue-700" : ""}
                    onClick={() => setUserType("admin")}
                  >
                    Admin
                  </Button>
                </div>

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input
                              placeholder={`Enter your ${userType} email`}
                              {...field}
                              autoComplete="email"
                              disabled={isSubmitting}
                              className="h-12"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center">
                          <div className="w-4 h-4 animate-spin border-2 border-white border-opacity-50 border-t-white rounded-full mr-2"></div>
                          Sending OTP...
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          Send OTP
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </div>
                      )}
                    </Button>
                  </form>
                </Form>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email</h2>
                <p className="text-gray-600 mb-6">
                  We have sent an OTP to your email address. Please check your inbox.
                </p>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleClick}

                >
                  Verify OTP
                </Button>
              </motion.div>
            )}

            <div className="mt-6 text-center text-sm">
              <p className="text-gray-600">
                Remember your password?{" "}
                <Link href="/auth/login" className="text-blue-600 hover:underline font-medium">
                  Sign In
                </Link>
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
