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
import { WEBSITE_LOGIN } from "../../../../../routes/WebsiteRoute";
import axios from "axios";
import { error } from "console";
import { showToast } from "@/lib/showToast";

function Page() {
    const [loading, setLoading] = useState(false);
    const [isTypePassword, setIsTypePassword] = useState(true);

    const FormSchema = zSchema
        .pick({
            name: true,
            email: true,
            password: true,
        })
        .extend({
            confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: "Password and confirm password must be same",
            path: ["confirmPassword"],
        });

    type FormValues = z.infer<typeof FormSchema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });


     const handleRegisterSubmit = async (values: FormValues) => {
    try {
        setLoading(true);

        const { data: registerResponse } = await axios.post(`/api/auth/register`, values);

        if (!registerResponse?.success) {
            throw new Error(registerResponse?.message || "Registration failed");
        }

        form.reset();
        showToast("success",registerResponse.message);

    } catch (error: any) {
        showToast("error",error.response?.data?.message || error.message || "Something went wrong");
    } finally {
        setLoading(false);
    }
};

   

        

    return (
        <Card className="w-[380px] my-5">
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

                {/* Title */}
                <div className="text-center -mt-8">
                    <h1 className="text-xl font-bold">Create Account</h1>
                    <p className="text-sm">Fill out the form to sign up</p>
                </div>

                {/* Form */}
                <div className="mt-6">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(handleRegisterSubmit)}
                            className="space-y-4"
                        >
                            {/* Name */}
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="text"
                                                placeholder="Enter Name"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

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

                            {/* Password */}
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder="********"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Confirm Password */}
                            <FormField
                                control={form.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Confirm Password</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Input
                                                    type={
                                                        isTypePassword
                                                            ? "password"
                                                            : "text"
                                                    }
                                                    placeholder="********"
                                                    {...field}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setIsTypePassword(
                                                            !isTypePassword
                                                        )
                                                    }
                                                    className="absolute right-3 top-2.5 text-gray-500"
                                                >
                                                    {isTypePassword ? (
                                                        <FaRegEyeSlash />
                                                    ) : (
                                                        <FaRegEye />
                                                    )}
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
                                text="Create Account"
                                className="w-full mt-2"
                                loading={loading}
                            />

                            <div className="text-center text-sm">
                                <div className="flex justify-center items-center gap-1">
                                    <p>Already have account?</p>
                                    <Link
                                        href={WEBSITE_LOGIN}
                                        className="text-primary underline"
                                    >
                                        Login!
                                    </Link>
                                </div>
                                <div className="mt-2">
                                    <Link
                                        href={""}
                                        className="text-primary underline"
                                    >
                                        Forget password?
                                    </Link>
                                </div>
                            </div>
                        </form>
                    </Form>
                </div>
            </CardContent>
        </Card>
    );
}

export default Page;
