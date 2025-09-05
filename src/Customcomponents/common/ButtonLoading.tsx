import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

interface ButtonLoadingProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    text: string;
    loading?: boolean;
}

export function ButtonLoading({
    type = "button",
    text,
    loading = false,
    className,
    ...props
}: ButtonLoadingProps) {
    return (
        <Button
            type={type}
            disabled={loading}
            className={cn("", className)}
            {...props}
        >
            {loading && <Loader2Icon className="animate-spin mr-2" />}
            {text}
        </Button>
    );
}
