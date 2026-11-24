"use client";

import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/core/cn";
import { controlClasses } from "@/components/ui/input";
import { useFieldControl } from "@/components/ui/field";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

/**
 * Select nativo estilizado (sem dependência de lib pesada).
 * Opções cheias do sistema operacional = melhor a11y e UX em mobile.
 */
export function Select({ className, id, children, ...props }: SelectProps): React.ReactElement {
  const field = useFieldControl();

  return (
    <div className="relative">
      <select
        id={id ?? field?.controlId}
        aria-describedby={props["aria-describedby"] ?? field?.describedBy}
        aria-invalid={props["aria-invalid"] ?? field?.invalid}
        className={cn(controlClasses, "h-10 appearance-none pr-9", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
      />
    </div>
  );
}
