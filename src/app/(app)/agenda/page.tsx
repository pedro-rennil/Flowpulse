import Link from "next/link";
import { Suspense } from "react";
import { Plus, CalendarX2 } from "lucide-react";
import { requirePermission } from "@/auth/guards";
import { can } from "@/auth/rbac";
import { toRepositoryContext } from "@/services/ports/context";
import { getAgendamentoRepository } from "@/services/registry";
import { PageHeader } from "@/components/feedback/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { queryString, queryInt } from "@/lib/core/query";
import { formatDateLong, toDateKey } from "@/lib/format/date";
import { formatCurrency } from "@/lib/format/currency";
import { isValidDateKey } from "@/lib/format/date";
import { STATUS_AGENDAMENTO, findServico, type StatusAgendamento } from "@/types/domain";
import { AgendaFilters } from "@/features/agenda/agenda-filters";
import { StatusBadge } from "@/features/agenda/status-badge";
import { CancelAgendamentoButton } from "@/features/agenda/cancel-agendamento-button";

export default async function AgendaPage({ searchParams }: PageProps<"/agenda">): Promise<React.ReactElement> {
  const user = await requirePermission("agenda:read");
  const ctx = toRepositoryContext(user);

  const params = await searchParams;
  const dateRaw = queryString(params.date, 10);
  const date = dateRaw && isValidDateKey(dateRaw) ? dateRaw : toDateKey(new Date());
  const statusRaw = queryString(params.status, 20);
  const status = STATUS_AGENDAMENTO.includes(statusRaw as StatusAgendamento)
    ? (statusRaw as StatusAgendamento)
    : undefined;
  const q = queryString(params.q, 100) ?? "";
  const page = queryInt(params.page, { min: 1, max: 999, fallback: 1 });

  const agendamentosResult = await getAgendamentoRepository().list(
    { date, status, q, page, pageSize: 20 },
    ctx,
  );

  if (!agendamentosResult.ok) {
    throw new Error(agendamentosResult.error.publicMessage);
  }
  const { items, total, pageSize } = agendamentosResult.data;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canWrite = can(user.role, "agenda:write");

  const pageHref = (targetPage: number): string => {
    const params2 = new URLSearchParams();
    params2.set("date", date);
    if (status) params2.set("status", status);
    if (q) params2.set("q", q);
    if (targetPage > 1) params2.set("page", String(targetPage));
    return `/agenda?${params2.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agenda"
        description={formatDateLong(date)}
        actions={
          canWrite ? (
            <Link href={`/agenda/novo?date=${date}`}>
              <Button>
                <Plus aria-hidden="true" />
                Novo agendamento
              </Button>
            </Link>
          ) : undefined
        }
      />

      {/* useSearchParams exige Suspense: sem a fronteira, o Next faz bailout
          e os filtros só aparecem após a hidratação. */}
      <Suspense fallback={<div className="h-[52px] animate-pulse rounded-card bg-muted" />}>
        <AgendaFilters initialDate={date} initialStatus={status} initialQ={q} />
      </Suspense>

      {items.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="Nenhum agendamento encontrado"
          description={
            status || q
              ? "Ajuste os filtros para ver outros horários desta data."
              : "Ainda não há horários para este dia. Use “Novo agendamento” para criar o primeiro."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-raised">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-border bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-fg-muted">
                <tr>
                  <th scope="col" className="px-4 py-3">Horário</th>
                  <th scope="col" className="px-4 py-3">Cliente</th>
                  <th scope="col" className="px-4 py-3">Serviço</th>
                  <th scope="col" className="px-4 py-3">Valor</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((agendamento) => (
                  <tr key={agendamento.id} className="transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium tabular-nums text-fg">
                      {agendamento.horario}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-fg">{agendamento.clienteNome}</div>
                      {agendamento.observacao ? (
                        <div className="text-xs text-fg-muted">{agendamento.observacao}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {findServico(agendamento.servico).nome}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-fg-muted">
                      {formatCurrency(agendamento.precoCentavos)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={agendamento.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {canWrite && agendamento.status !== "cancelado" && agendamento.status !== "concluido" ? (
                          <CancelAgendamentoButton
                            agendamentoId={agendamento.id}
                            clienteNome={agendamento.clienteNome}
                          />
                        ) : null}
                        {canWrite ? (
                          <Link href={`/agenda/${agendamento.id}/editar`}>
                            <Button variant="ghost" size="sm">Editar</Button>
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-between gap-3" aria-label="Paginação">
          <p className="text-sm text-fg-muted">
            Página {page} de {totalPages} · {total} registros
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={pageHref(page - 1)}>
                <Button variant="secondary" size="sm">Anterior</Button>
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link href={pageHref(page + 1)}>
                <Button variant="secondary" size="sm">Próxima</Button>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
