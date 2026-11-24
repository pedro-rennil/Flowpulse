"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/core/cn";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  readonly title?: string;
  /** Mensagem segura (jamais stack trace/detalhe interno). */
  readonly message: string;
  readonly onRetry?: () => void;
  readonly className?: string;
}

/** Estado de erro amigável com ação de recuperação e mensagem segura. */
export function ErrorState({
  title = "Não foi possível carregar",
  message,
  onRetry,
  className,
}: ErrorStateProps): React.ReactElement {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-950 dark:bg-red-950/40",
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
        <AlertTriangle aria-hidden="true" className="size-5" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-red-900 dark:text-red-200">{title}</p>
        <p className="mx-auto max-w-md text-sm text-red-700 dark:text-red-300">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}
