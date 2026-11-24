"use client";

import { createContext, useId, useContext, type ReactNode } from "react";
import { cn } from "@/lib/core/cn";

interface FieldContextValue {
  readonly controlId: string;
  readonly describedBy?: string;
  readonly invalid: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldControl(): FieldContextValue | null {
  return useContext(FieldContext);
}

export interface FieldProps {
  readonly label: string;
  readonly error?: string;
  readonly hint?: string;
  readonly required?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

/**
 * Campo de formulário acessível: label associado, descrição via aria-describedby
 * e erro anunciado com role="alert". Controles (Input/Select/Textarea) consomem
 * o contexto para receberem id/aria automaticamente.
 */
export function Field({
  label,
  error,
  hint,
  required,
  className,
  children,
}: FieldProps): React.ReactElement {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <FieldContext.Provider
      value={{ controlId: id, describedBy, invalid: Boolean(error) }}
    >
      <div className={cn("space-y-1.5", className)}>
        <label htmlFor={id} className="block text-sm font-medium text-fg">
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-1 text-red-600 dark:text-red-400">
              *
            </span>
          ) : null}
        </label>
        {children}
        {hint && !error ? (
          <p id={hintId} className="text-xs text-fg-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}
