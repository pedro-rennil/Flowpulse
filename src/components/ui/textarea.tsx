"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/core/cn";
import { controlClasses } from "@/components/ui/input";
import { useFieldControl } from "@/components/ui/field";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({
  className,
  id,
  ...props
}: TextareaProps): React.ReactElement {
  const field = useFieldControl();

  return (
    <textarea
      id={id ?? field?.controlId}
      aria-describedby={props["aria-describedby"] ?? field?.describedBy}
      aria-invalid={props["aria-invalid"] ?? field?.invalid}
      className={cn(controlClasses, "min-h-24 resize-y", className)}
      {...props}
    />
  );
}
