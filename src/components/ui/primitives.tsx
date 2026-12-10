import React from "react";
import { cn } from "@/lib/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  const variants = {
    primary: "bg-[#245c4b] text-white hover:bg-[#1b473a] shadow-xs",
    secondary: "bg-[#f2ede3] text-[#16222f] hover:bg-[#e5dfd2]",
    outline:
      "border border-[#d8d1c4] bg-white text-[#16222f] hover:bg-[#f6f3ec]",
    ghost: "text-[#16222f] hover:bg-[#f2ede3]",
    danger: "bg-[#b42318] text-white hover:bg-[#911b12]",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg",
    md: "h-10 px-4 text-sm rounded-lg",
    lg: "h-11 px-5 text-sm rounded-xl",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#e3ddd1] bg-white shadow-[0_1px_3px_rgba(22,34,47,0.04)]",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "success" | "warning" | "danger" | "primary";
}) {
  const variants = {
    neutral: "bg-[#f2ede3] text-[#3f4b57] border-[#e3ddd1]",
    primary: "bg-[#e6f0ec] text-[#1b473a] border-[#c4dcd2]",
    success: "bg-[#ecfdf3] text-[#067647] border-[#abefc6]",
    warning: "bg-[#fffaeb] text-[#b54708] border-[#fedf89]",
    danger: "bg-[#fef3f2] text-[#b42318] border-[#fecdca]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-lg border border-[#d8d1c4] bg-white px-3 text-sm text-[#16222f] placeholder:text-[#86919c] focus:border-[#245c4b] focus:outline-none focus:ring-2 focus:ring-[#245c4b]/15",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-lg border border-[#d8d1c4] bg-white px-3 text-sm text-[#16222f] focus:border-[#245c4b] focus:outline-none focus:ring-2 focus:ring-[#245c4b]/15",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-[#d8d1c4] bg-white p-3 text-sm text-[#16222f] placeholder:text-[#86919c] focus:border-[#245c4b] focus:outline-none focus:ring-2 focus:ring-[#245c4b]/15",
        className
      )}
      {...props}
    />
  );
}
