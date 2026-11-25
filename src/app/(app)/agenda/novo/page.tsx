import { requirePermission } from "@/auth/guards";
import { toRepositoryContext } from "@/services/ports/context";
import { getClienteRepository } from "@/services/registry";
import { PageHeader } from "@/components/feedback/page-header";
import { queryString } from "@/lib/core/query";
import { isValidDateKey, toDateKey } from "@/lib/format/date";
import { AgendamentoForm } from "@/features/agenda/agendamento-form";

export default async function NovoAgendamentoPage({
  searchParams,
}: PageProps<"/agenda/novo">): Promise<React.ReactElement> {
  const user = await requirePermission("agenda:write");
  const ctx = toRepositoryContext(user);

  const params = await searchParams;
  const dateRaw = queryString(params.date, 10);
  const date = dateRaw && isValidDateKey(dateRaw) ? dateRaw : toDateKey(new Date());

  const clientesResult = await getClienteRepository().list({ pageSize: 50 }, ctx);
  if (!clientesResult.ok) throw new Error(clientesResult.error.publicMessage);

  const clientes = clientesResult.data.items.map((cliente) => ({
    id: cliente.id,
    nome: cliente.nome,
  }));

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Novo agendamento"
        description="Preencha os dados do horário. Campos obrigatórios estão sinalizados."
      />
      <div className="rounded-card border border-border bg-raised p-5 sm:p-6">
        <AgendamentoForm
          clientes={clientes}
          defaultValues={{ data: date, status: "confirmado" }}
          submitLabel="Criar agendamento"
        />
      </div>
    </div>
  );
}
