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
import { z } from "zod";
import { useState } from "react";
import { FaRegEyeSlash, FaRegEye } from "react-icons/fa";
import Link from "next/link";
import { WEBSITE_REGISTER, WEBSITE_RESETPASSWORD } from "../../../../../routes/WebsiteRoute";
import axios from "axios";
import { showToast } from "@/lib/showToast";
import OtpVerification from "@/Customcomponents/OtpVerification";
import { useDispatch } from "react-redux";
import { login } from "@/store/auth-Reducer";
import { useRouter, useSearchParams } from "next/navigation";

const LoginPage = () => {
  const dispatch = useDispatch()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [loading, setLoading] = useState(false);
  const [otpVerificationloading, setOtpVerificationloading] = useState(false);
  const [isTypePassword, setIsTypePassword] = useState(true);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);

  const FormSchema = zSchema.pick({
    email: true,
  }).extend({
    password: z.string().min(3, "Password field is required"),
  });

  type FormValues = z.infer<typeof FormSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Step 1: Login
  const handleLoginSubmit = async (values: FormValues) => {
    try {
      setLoading(true);

      const { data } = await axios.post(`/api/auth/login`, values);

      if (!data?.success) {
        throw new Error(data?.message || "Login failed");
      }

      setOtpEmail(values.email); // move to OTP verification step
      form.reset();
      showToast("success", data.message);
    } catch (error: any) {
      showToast(
        "error",
        error.response?.data?.message || error.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: OTP verification
const handleOtpVerification = async (values: { otp: string; email: string }) => {
  try {
    setOtpVerificationloading(true);

    const { data } = await axios.post(`/api/auth/verify-otp`, values);

    if (!data?.success) {
      throw new Error(data?.message || "OTP verification failed");
    }

    showToast("success", data.message);

    // FIXED: use the correct API response object
    dispatch(login(data.data));

    // Example: redirect to dashboard
     // Redirect logic
    if (searchParams.has("callback")) {
      const callbackUrl = searchParams.get("callback");
      if (callbackUrl) router.push(callbackUrl);
    } else {
      if (data.data.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/user/dashboard");
      }
    }
    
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
              <h1 className="text-xl font-bold">Login Into Account</h1>
              <p className="text-sm">Fill in your details to login</p>
            </div>

            {/* Form */}
            <div className="mt-6">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleLoginSubmit)}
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

                  {/* Password with toggle */}
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type={isTypePassword ? "password" : "text"}
                              placeholder="********"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => setIsTypePassword(!isTypePassword)}
                              className="absolute right-3 top-2.5 text-gray-500"
                            >
                              {isTypePassword ? <FaRegEyeSlash /> : <FaRegEye />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Submit button */}
                  <ButtonLoading
                    type="submit"
                    text="Login"
                    className="w-full mt-2"
                    loading={loading}
                  />

                  <div className="text-center text-sm">
                    <div className="flex justify-center items-center gap-1">
                      <p>Don't have account?</p>
                      <Link
                        href={WEBSITE_REGISTER}
                        className="text-primary underline"
                      >
                        Create account!
                      </Link>
                    </div>
                    <div className="mt-2">
                      <Link href={WEBSITE_RESETPASSWORD} className="text-primary underline">
                        Forget password?
                      </Link>
                    </div>
                  </div>
                </form>
              </Form>
            </div>
          </>
        ) : (
          <OtpVerification
            email={otpEmail}
            onSubmit={handleOtpVerification}
            loading={otpVerificationloading}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default LoginPage;
