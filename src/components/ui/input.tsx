"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/core/cn";
import { useFieldControl } from "@/components/ui/field";

/** Base visual compartilhada por Input, Textarea e Select (consistência + foco). */
export const controlClasses =
  "w-full rounded-md border border-border-input bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 aria-invalid:focus-visible:outline-red-600";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, type = "text", id, ...props }: InputProps): React.ReactElement {
  const field = useFieldControl();

  return (
    <input
      type={type}
      id={id ?? field?.controlId}
      aria-describedby={props["aria-describedby"] ?? field?.describedBy}
      aria-invalid={props["aria-invalid"] ?? field?.invalid}
      className={cn(controlClasses, "h-10", className)}
      {...props}
    />
  );
}
