"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { verifyOtpAndReset } from "@/actions/authActions";
import { resetPasswordSchema } from "@/lib/zod";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import Loader from "@/components/Loader";


import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"


const ResetPassword = () => {

    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";


    const [value, setValue] = useState("");
    const [isAllowed, setIsAllowed] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState(1);


    const router = useRouter();
    const form = useForm({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            email: email,
            password: "",
        },
    });


    useEffect(() => {
        const isFlowAllowed = localStorage.getItem("otpFlowAllowed");
        if (!isFlowAllowed) {
            setIsAllowed(false);
            router.replace("/auth/forgot-password");
        } else {
            setIsAllowed(true);
        }
    }, [router]);



    const handleOtpSubmit = () => {

        const code = value;
        if (code.length !== 6) {
            toast.error("Please enter the 6-digit OTP", { position: "bottom-right" });
            return;
        }
        setStep(2);
    };

    const onSubmit = async (values) => {

        setIsSubmitting(true);
        try {

            const code = value;
            const res = await verifyOtpAndReset({
                email: values.email,
                otp: code,
                newPassword: values.password,
            });

            if (res.success) {
                toast.success(res?.message, { position: "bottom-right" });
                localStorage.removeItem("otpFlowAllowed");
                setStep(3);
            } else {
                toast.error(res?.message, { position: "bottom-right" });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isAllowed === false) return null;

    if (isAllowed === null) {
        return (
            <Loader />
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full border border-gray-100"
            >
                {step === 1 && (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-4">Enter OTP</h2>
                        <p className="text-gray-600 mb-6">Check your email for the 6-digit OTP code</p>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleOtpSubmit();
                            }}
                        >
                            <div className="flex justify-center space-x-2 mb-4 ">
                                <InputOTP
                                    maxLength={6}
                                    value={value}
                                    onChange={(value) => setValue(value)}
                                    pattern={REGEXP_ONLY_DIGITS}
                                >
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} />
                                        <InputOTPSlot index={1} />
                                        <InputOTPSlot index={2} />
                                        <InputOTPSlot index={3} />
                                        <InputOTPSlot index={4} />
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>

                            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" type="submit"
                                disabled={value.length !== 6}
                            >
                                Verify OTP
                            </Button>
                        </form>
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <div className="flex items-center mb-5">
                            <Button variant="outline" asChild onClick={() => setStep(1)}>
                                <div>
                                    <ArrowLeft className="h-4 w-4" />
                                </div>
                            </Button>
                            <h2 className="text-xl font-bold  text-center ml-auto mr-auto">Set New Password</h2>
                        </div>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>New Password <span className="text-red-500">*</span></FormLabel>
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
                                <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12">
                                    Reset Password
                                </Button>


                            </form>
                        </Form>
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Password Updated</h2>
                        <p className="text-gray-600 mb-6">You can now log in with your new password.</p>
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" onClick={() => router.push("/auth/login")}>Go to Login</Button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default ResetPassword;
