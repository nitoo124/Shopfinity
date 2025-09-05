"use client";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zSchema } from "@/lib/zodSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ButtonLoading } from "@/Customcomponents/common/ButtonLoading";
import { showToast } from "@/lib/showToast";
import axios from "axios";
import { z } from "zod";

type OtpVerificationProps = {
  email: string;
  onSubmit: (values: { otp: string; email: string }) => Promise<void>;
  loading: boolean;
};

function OtpVerification({ email, onSubmit, loading }: OtpVerificationProps) {
  const formSchema = zSchema.pick({
    otp: true,
    email: true,
  });

  type FormValues = z.infer<typeof formSchema>;

  const [isResendingOtp, setIsResendingOtp] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      otp: "",
      email: email,
    },
  });

  const handleOtpSubmit = async (values: FormValues) => {
    await onSubmit(values);
  };

  const resendOTP = async () => {
    try {
      setIsResendingOtp(true);

      const { data } = await axios.post("/api/auth/resendOtp", { email });

      if (!data?.success) {
        throw new Error(data?.message || "Login failed");
      }

      showToast("success", data.message);
    } catch (error: any) {
      showToast(
        "error",
        error.response?.data?.message || error.message || "Something went wrong"
      );
    } finally {
      setIsResendingOtp(false);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      {/* Heading */}
      <h2 className="text-xl font-semibold mb-1">🔒 Secure OTP Verification</h2>
      <p className="text-sm text-gray-500 mb-6">
        Please enter the <span className="font-medium">6-digit code</span> we
        just sent to{" "}
        <span className="font-semibold text-gray-700">{email}</span>
      </p>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleOtpSubmit)}
          className="space-y-6 w-full max-w-sm"
        >
          {/* OTP Input */}
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Enter Your OTP Code
                </FormLabel>
                <FormControl>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={field.value}
                      onChange={field.onChange}
                      className="gap-2"
                    >
                      <InputOTPGroup className="gap-2">
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup className="gap-2">
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="mt-3">
            <ButtonLoading
              type="submit"
              text="✅ Verify & Continue"
              className="w-full cursor-pointer"
              loading={loading}
            />
            <div className="text-center mt-5">
              {isResendingOtp ? (
                <span className="text-md text-gray-600">
                  🔄 Sending a new code...
                </span>
              ) : (
                <button
                  onClick={resendOTP}
                  type="button"
                  className="text-blue-500 cursor-pointer hover:underline"
                >
                  Didn’t receive the code?{" "}
                  <span className="font-semibold">Resend OTP</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}

export default OtpVerification;
