import { Skeleton, CardsSkeleton, TableSkeleton } from "@/components/ui/skeleton";

/**
 * Esqueleto do shell autenticado (fallback do Suspense do layout).
 * Determinístico (sem Date.now/Math.random) — exigência do Cache Components.
 */
export function ShellSkeleton(): React.ReactElement {
  return (
    <div className="min-h-screen bg-surface" role="status" aria-label="Carregando painel">
      <div className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-raised lg:block">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="space-y-2 px-3 py-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
        <div className="border-t border-border px-5 py-3">
          <Skeleton className="h-4 w-32" />
        </div>
      </div>

      <div className="lg:pl-64">
        <div className="sticky top-0 z-30 flex h-14 items-center border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
          <Skeleton className="ml-auto h-8 w-36" />
        </div>
        <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <CardsSkeleton />
          <TableSkeleton rows={5} />
        </main>
      </div>
      <span className="sr-only">Carregando painel…</span>
    </div>
  );
}
