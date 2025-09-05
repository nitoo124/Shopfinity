"use client";
import { Card, CardContent } from "@/components/ui/card";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import axios from "axios";
import { showToast } from "@/lib/showToast";
import { zSchema } from "@/lib/zodSchema";
import { useRouter } from "next/navigation";
import { WEBSITE_LOGIN } from "../../routes/WebsiteRoute";

function UpdatePassword({ email }: { email: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [isTypePassword, setIsTypePassword] = useState(true);

    const FormSchema = zSchema
        .pick({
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
            email: email, // ✅ pass prop value
            password: "",
            confirmPassword: "",
        },
    });

    const handlePasswordUpdate = async (values: FormValues) => {
        try {
            setLoading(true);

            const { data: passwordUpdate } = await axios.put(
                `/api/auth/reset-password/update-password`,
                values
            );

            if (!passwordUpdate?.success) {
                throw new Error(passwordUpdate?.message || "Password update failed");
            }

            form.reset();
            showToast("success", passwordUpdate.message);
            router.push(WEBSITE_LOGIN);
        } catch (error: any) {
            showToast(
                "error",
                error.response?.data?.message || error.message || "Something went wrong"
            );
        } finally {
            setLoading(false); // ✅ reset loading
        }
    };

    return (
      
            <div>
                {/* Title */}
                <div className="text-center -mt-8">
                    <h1 className="text-xl font-bold">Update Password</h1>
                    <p className="text-sm">Create new password by filling below form.</p>
                </div>

                {/* Form */}
                <div className="mt-6">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(handlePasswordUpdate)}
                            className="space-y-4"
                        >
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
                                text="Update Password"
                                className="w-full mt-2"
                                loading={loading}
                            />
                        </form>
                    </Form>
                </div>
            </div>
       
    );
}

export default UpdatePassword;
