import { requirePermission } from "@/auth/guards";
import { can } from "@/auth/rbac";
import { Suspense } from "react";
import { toRepositoryContext } from "@/services/ports/context";
import { getClienteRepository } from "@/services/registry";
import { PageHeader } from "@/components/feedback/page-header";
import { ErrorState } from "@/components/feedback/error-state";
import { queryInt, queryString } from "@/lib/core/query";
import { ClientesPanel } from "@/features/clientes/clientes-panel";

export default async function ClientesPage({
  searchParams,
}: PageProps<"/clientes">): Promise<React.ReactElement> {
  const user = await requirePermission("clientes:read");
  const ctx = toRepositoryContext(user);

  const params = await searchParams;
  const q = queryString(params.q, 100) ?? "";
  const page = queryInt(params.page, { min: 1, max: 999, fallback: 1 });

  const result = await getClienteRepository().list({ q, page, pageSize: 24 }, ctx);
  if (!result.ok) {
    throw new Error(result.error.publicMessage);
  }

  const { items, total } = result.data;
  const canWrite = can(user.role, "clientes:write");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description={
          total > 0
            ? `${total} cliente${total === 1 ? "" : "s"} cadastrado${total === 1 ? "" : "s"}`
            : "Base de clientes da unidade"
        }
      />
      {/* ClientesPanel usa useSearchParams → atrás de Suspense (evita bailout
          e permite que os dados fluam no shell estático). */}
      <Suspense
        fallback={
          <div className="space-y-4" role="status" aria-label="Carregando clientes">
            <div className="h-10 w-full max-w-md animate-pulse rounded-md bg-muted" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-28 animate-pulse rounded-card bg-muted" />
              ))}
            </div>
            <span className="sr-only">Carregando…</span>
          </div>
        }
      >
        <ClientesPanel items={items} initialQ={q} canWrite={canWrite} />
      </Suspense>
      {total > 0 && items.length === 0 ? (
        <ErrorState
          title="Página fora do alcance"
          message="A busca não retornou resultados nesta página. Volte ao início da lista."
        />
      ) : null}
    </div>
  );
}
