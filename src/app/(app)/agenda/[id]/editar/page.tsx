import { notFound } from "next/navigation";
import { requirePermission } from "@/auth/guards";
import { toRepositoryContext } from "@/services/ports/context";
import { getAgendamentoRepository, getClienteRepository } from "@/services/registry";
import { PageHeader } from "@/components/feedback/page-header";
import { AgendamentoForm } from "@/features/agenda/agendamento-form";

export default async function EditarAgendamentoPage({
  params,
}: PageProps<"/agenda/[id]/editar">): Promise<React.ReactElement> {
  const user = await requirePermission("agenda:write");
  const ctx = toRepositoryContext(user);

  const { id } = await params;
  const [agendamentoResult, clientesResult] = await Promise.all([
    getAgendamentoRepository().getById(id, ctx),
    getClienteRepository().list({ pageSize: 50 }, ctx),
  ]);

  if (!agendamentoResult.ok) {
    // NOT_FOUND (inclusive de outro escopo) → 404, sem vazar existência.
    notFound();
  }
  const agendamento = agendamentoResult.data;
  const clientes = clientesResult.ok
    ? clientesResult.data.items.map((cliente) => ({ id: cliente.id, nome: cliente.nome }))
    : [];

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Editar agendamento"
        description={`${agendamento.clienteNome} · ${agendamento.data} às ${agendamento.horario}`}
      />
      <div className="rounded-card border border-border bg-raised p-5 sm:p-6">
        <AgendamentoForm
          clientes={clientes}
          defaultValues={{
            id: agendamento.id,
            clienteId: agendamento.clienteId,
            servico: agendamento.servico,
            data: agendamento.data,
            horario: agendamento.horario,
            status: agendamento.status,
            observacao: agendamento.observacao ?? "",
          }}
          submitLabel="Salvar alterações"
        />
      </div>
    </div>
  );
}
