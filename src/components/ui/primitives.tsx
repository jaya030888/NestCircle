import React from "react";
import { cn } from "@/lib/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "coral";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  const variants = {
    primary: "bg-[#226192] text-white hover:bg-[#1a4b73] shadow-xs",
    secondary: "bg-[#f4f1ea] text-[#16222f] hover:bg-[#e5dfd2]",
    outline:
      "border border-[#d5cec0] bg-white text-[#16222f] hover:bg-[#f4f1ea]",
    ghost: "text-[#16222f] hover:bg-[#e3ded3]",
    danger: "bg-[#cb0e31] text-white hover:bg-[#a30b27]",
    coral: "bg-[#ef8557] text-[#16222f] font-semibold hover:bg-[#e57342]",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg",
    md: "h-10 px-4 text-sm rounded-lg",
    lg: "h-11 px-5 text-sm rounded-lg",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 active:translate-y-[0.5px] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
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
        "rounded-2xl border border-[#dcd6ca] bg-white shadow-[0_2px_8px_rgba(22,34,47,0.04)]",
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
  variant?: "neutral" | "success" | "warning" | "danger" | "primary" | "coral";
}) {
  const variants = {
    neutral: "bg-[#f4f1ea] text-[#3f4b57] border-[#dcd6ca]",
    primary: "bg-[#e6eff7] text-[#1a4b73] border-[#bdd4e8]",
    success: "bg-[#eef6c4] text-[#2c3b00] border-[#bad62c]",
    warning: "bg-[#fff0f2] text-[#8f1d32] border-[#fda2ac]",
    danger: "bg-[#cb0e31] text-white border-[#cb0e31]",
    coral: "bg-[#fdf0ea] text-[#8f3812] border-[#ef8557]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium",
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
        "h-10 w-full rounded-lg border border-[#d5cec0] bg-white px-3 text-sm text-[#16222f] placeholder:text-[#7b8691] focus:border-[#226192] focus:outline-none focus:ring-2 focus:ring-[#226192]/15",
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
        "h-10 w-full rounded-lg border border-[#d5cec0] bg-white px-3 text-sm text-[#16222f] focus:border-[#226192] focus:outline-none focus:ring-2 focus:ring-[#226192]/15",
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
        "w-full rounded-lg border border-[#d5cec0] bg-white p-3 text-sm text-[#16222f] placeholder:text-[#7b8691] focus:border-[#226192] focus:outline-none focus:ring-2 focus:ring-[#226192]/15",
        className
      )}
      {...props}
    />
  );
}

export function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-[#3f4b57]">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Alert({
  variant = "error",
  className,
  children,
}: {
  variant?: "error" | "success" | "warning";
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    error: "border-[#fecdca] bg-[#fef3f2] text-[#cb0e31]",
    success: "border-[#bad62c] bg-[#eef6c4] text-[#2c3b00]",
    warning: "border-[#fda2ac] bg-[#fff0f2] text-[#8f1d32]",
  };
  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "flex items-start gap-2 rounded-lg border p-3 text-xs",
        styles[variant],
        className
      )}
    >
      {children}
    </div>
  );
}
