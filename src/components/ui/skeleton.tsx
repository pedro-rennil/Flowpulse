import { cn } from "@/lib/core/cn";

export interface SkeletonProps {
  readonly className?: string;
}

/** Bloco de carregamento com dimensões estáveis (evita layout shift). */
export function Skeleton({ className }: SkeletonProps): React.ReactElement {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function CardsSkeleton({ count = 4 }: { count?: number }): React.ReactElement {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-label="Carregando indicadores">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-28 rounded-card" />
      ))}
      <span className="sr-only">Carregando…</span>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }): React.ReactElement {
  return (
    <div
      role="status"
      aria-label="Carregando resultados"
      className="overflow-hidden rounded-card border border-border bg-raised"
    >
      <div className="flex gap-4 border-b border-border px-4 py-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="hidden h-4 w-28 sm:block" />
        <Skeleton className="ml-auto h-4 w-16" />
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-border px-4 py-3 last:border-b-0">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="ml-auto h-6 w-20 rounded-full" />
        </div>
      ))}
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
