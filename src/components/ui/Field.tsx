"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

/** Accessible labelled input with inline error messaging. */

const inputBase =
  "w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-bronze";

interface FieldWrapperProps {
  label: string;
  error?: string;
  id: string;
  children: React.ReactNode;
}

export function FieldWrapper({ label, error, id, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-charcoal">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  id: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...props }, ref) => (
    <FieldWrapper label={label} error={error} id={id}>
      <input
        ref={ref}
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputBase, error && "border-red-800/50", className)}
        {...props}
      />
    </FieldWrapper>
  )
);
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  id: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className, ...props }, ref) => (
    <FieldWrapper label={label} error={error} id={id}>
      <textarea
        ref={ref}
        id={id}
        aria-invalid={!!error}
        className={cn(inputBase, "min-h-32 resize-y", error && "border-red-800/50", className)}
        {...props}
      />
    </FieldWrapper>
  )
);
Textarea.displayName = "Textarea";
