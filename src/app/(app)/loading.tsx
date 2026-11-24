import { CardsSkeleton, TableSkeleton } from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Fallback de navegação entre páginas do painel (client-side navigation).
 * Dimensões estáveis para evitar layout shift quando o conteúdo chega.
 */
export default function Loading(): React.ReactElement {
  return (
    <div className="space-y-6" role="status" aria-label="Carregando página">
      <div className="space-y-2">
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <CardsSkeleton />
      <TableSkeleton rows={5} />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
