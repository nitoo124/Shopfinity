"use client";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { zSchema } from "../../../../lib/zodSchema";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ButtonLoading } from "@/Customcomponents/common/ButtonLoading";
import { useState } from "react";
import Link from "next/link";
import { WEBSITE_LOGIN } from "../../../../../routes/WebsiteRoute";
import axios from "axios";
import { showToast } from "@/lib/showToast";
import OtpVerification from "@/Customcomponents/OtpVerification";
import UpdatePassword from "@/components/UpdatePassword";


const ResetPasswordPage = () => {
    const [emailVerificationLoading, setEmailVerificationLoading] = useState(false);
    const [otpEmail, setOtpEmail] = useState<string | null>(null);
    const [otpVerificationloading, setOtpVerificationloading] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(false);

    const formSchema = zSchema.pick({
        email: true,
    });

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
        },
    });

    const handleEmailVerification = async (values: any) => {
        try {
            setEmailVerificationLoading(true);

            const { data: sendOtpResponse } = await axios.post(
                `/api/auth/reset-password/send-otp`,
                values
            );

            if (!sendOtpResponse?.success) {
                throw new Error(sendOtpResponse?.message || "OTP verification failed");
            }

            setOtpEmail(values.email);
            showToast("success", sendOtpResponse.message);
        } catch (error: any) {
            showToast(
                "error",
                error.response?.data?.message || error.message || "Something went wrong"
            );
        } finally {
            setEmailVerificationLoading(false);
        }
    };

    const handleOtpVerification = async (values: { otp: string; email: string }) => {
        try {
            setOtpVerificationloading(true);

            const { data: sendOtpResponse } = await axios.post(
                `/api/auth/reset-password/verify-otp`,
                values
            );

            if (!sendOtpResponse?.success) {
                throw new Error(sendOtpResponse?.message || "OTP verification failed");
            }

            showToast("success", sendOtpResponse.message);
            setIsOtpVerified(true);
        } catch (error: any) {
            showToast(
                "error",
                error.response?.data?.message || error.message || "Something went wrong"
            );
        } finally {
            setOtpVerificationloading(false);
        }
    };

    return (
        <Card className="w-[380px]">
            <CardContent>
                {/* Logo */}
                <div className="flex justify-center">
                    <Image
                        src="/logo.png"
                        alt="shopfinity"
                        width={120}
                        height={120}
                        className="max-w-[120px]"
                    />
                </div>

                {!otpEmail ? (
                    <>
                        {/* Title */}
                        <div className="text-center -mt-8">
                            <h1 className="text-xl font-bold">Reset Password</h1>
                            <p className="text-sm">Enter your email for password reset.</p>
                        </div>

                        {/* Form */}
                        <div className="mt-6">
                            <Form {...form}>
                                <form
                                    onSubmit={form.handleSubmit(handleEmailVerification)}
                                    className="space-y-4"
                                >
                                    {/* Email */}
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="email"
                                                        placeholder="example@gmail.com"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Submit button */}
                                    <ButtonLoading
                                        type="submit"
                                        text="Send OTP"
                                        className="w-full mt-2"
                                        loading={emailVerificationLoading}
                                    />

                                    <div className="text-center text-sm">
                                        <div className="flex justify-center items-center gap-1">
                                            <Link
                                                href={WEBSITE_LOGIN}
                                                className="text-primary underline"
                                            >
                                                Back to Login
                                            </Link>
                                        </div>
                                    </div>
                                </form>
                            </Form>
                        </div>
                    </>
                ) : (
                    <>
                        {!isOtpVerified ? (
                            <OtpVerification
                                email={otpEmail}
                                onSubmit={handleOtpVerification}
                                loading={otpVerificationloading}
                            />
                        ) : (
                            <UpdatePassword email={otpEmail} />
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default ResetPasswordPage;
