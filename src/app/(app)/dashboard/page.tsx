import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CircleDollarSign,
  ClipboardCheck,
} from "lucide-react";
import { requirePermission } from "@/auth/guards";
import { toRepositoryContext } from "@/services/ports/context";
import { getAgendamentoRepository } from "@/services/registry";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { addDays, isPastSlot, toDateKey } from "@/lib/format/date";
import { formatCurrency } from "@/lib/format/currency";
import { findServico } from "@/types/domain";
import { StatusBadge } from "@/features/agenda/status-badge";

interface MetricCardProps {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
  readonly icon: React.ReactNode;
}

function MetricCard({ label, value, hint, icon }: MetricCardProps): React.ReactElement {
  return (
    <div className="rounded-card border border-border bg-raised p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          {icon}
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-fg">{value}</p>
      <p className="mt-1 text-xs text-fg-subtle">{hint}</p>
    </div>
  );
}

export default async function DashboardPage(): Promise<React.ReactElement> {
  const user = await requirePermission("agenda:read");
  const ctx = toRepositoryContext(user);

  const todayKey = toDateKey(new Date());
  const tomorrowKey = addDays(todayKey, 1);

  const [todayResult, tomorrowResult] = await Promise.all([
    getAgendamentoRepository().list({ date: todayKey, pageSize: 50 }, ctx),
    getAgendamentoRepository().list({ date: tomorrowKey, pageSize: 50 }, ctx),
  ]);

  if (!todayResult.ok) throw new Error(todayResult.error.publicMessage);
  if (!tomorrowResult.ok) throw new Error(tomorrowResult.error.publicMessage);

  const today = todayResult.data.items;
  const ativos = today.filter((item) => item.status !== "cancelado");
  const concluidos = today.filter((item) => item.status === "concluido");
  const pendentes = today.filter((item) => item.status === "pendente");
  const faturamento = concluidos.reduce((sum, item) => sum + item.precoCentavos, 0);

  const now = new Date();
  const proximos = ativos
    .filter((item) => !isPastSlot(item.data, item.horario, now))
    .sort((a, b) => a.horario.localeCompare(b.horario))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0] ?? user.name}`}
        description="Aqui está o pulso do dia: horários, pendências e faturamento."
        actions={
          <Link href="/agenda">
            <Button variant="secondary">
              Abrir agenda
              <ArrowRight aria-hidden="true" />
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Agendamentos hoje"
          value={String(ativos.length)}
          hint={`${today.length} no total (inclui cancelados)`}
          icon={<CalendarCheck2 aria-hidden="true" className="size-4" />}
        />
        <MetricCard
          label="A confirmar"
          value={String(pendentes.length)}
          hint="Pendentes aguardando confirmação"
          icon={<CalendarClock aria-hidden="true" className="size-4" />}
        />
        <MetricCard
          label="Concluídos"
          value={`${concluidos.length}/${ativos.length}`}
          hint="Atendimentos finalizados no dia"
          icon={<ClipboardCheck aria-hidden="true" className="size-4" />}
        />
        <MetricCard
          label="Faturamento do dia"
          value={formatCurrency(faturamento)}
          hint="Somatório dos serviços concluídos"
          icon={<CircleDollarSign aria-hidden="true" className="size-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="space-y-3 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
              Próximos horários
            </h2>
            <Link href="/agenda">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {proximos.length === 0 ? (
            <EmptyState
              icon={CalendarCheck2}
              title="Nada mais para hoje"
              description="Todos os horários do dia já passaram ou não há agendamentos futuros restantes."
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-raised">
              {proximos.map((agendamento) => (
                <li key={agendamento.id} className="flex items-center gap-4 px-4 py-3">
                  <span className="w-14 shrink-0 text-sm font-semibold tabular-nums text-brand-700 dark:text-brand-300">
                    {agendamento.horario}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-fg">
                      {agendamento.clienteNome}
                    </p>
                    <p className="truncate text-xs text-fg-muted">
                      {findServico(agendamento.servico).nome} · {agendamento.duracaoMin} min
                    </p>
                  </div>
                  <StatusBadge status={agendamento.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
            Amanhã
          </h2>
          <div className="rounded-card border border-border bg-raised p-4">
            <p className="text-2xl font-semibold tabular-nums tracking-tight text-fg">
              {tomorrowResult.data.total}
            </p>
            <p className="mt-1 text-xs text-fg-subtle">agendamentos marcados para amanhã</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="info">{user.role}</Badge>
              <Badge variant="neutral">{user.unidade}</Badge>
            </div>
          </div>
          <Link href={`/agenda?date=${tomorrowKey}`} className="block">
            <Button variant="secondary" className="w-full">
              Ver agenda de amanhã
              <ArrowRight aria-hidden="true" />
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}
