"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency, formatDuration } from "@/lib/format/currency";
import { SERVICOS, STATUS_AGENDAMENTO, type StatusAgendamento } from "@/types/domain";
import {
  saveAgendamentoAction,
  type AgendamentoActionState,
} from "@/features/agenda/actions";

const STATUS_LABELS: Record<StatusAgendamento, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export interface ClienteOption {
  readonly id: string;
  readonly nome: string;
}

export interface AgendamentoFormProps {
  readonly clientes: readonly ClienteOption[];
  readonly defaultValues?: {
    readonly id?: string;
    readonly clienteId?: string;
    readonly servico?: string;
    readonly data?: string;
    readonly horario?: string;
    readonly status?: StatusAgendamento;
    readonly observacao?: string;
  };
  readonly submitLabel: string;
}

/**
 * Formulário de agendamento (criar/editar).
 * Erros voltam por campo via useActionState; sucesso → redirect da action.
 */
export function AgendamentoForm({
  clientes,
  defaultValues,
  submitLabel,
}: AgendamentoFormProps): React.ReactElement {
  const [state, formAction, pending] = useActionState<AgendamentoActionState, FormData>(
    saveAgendamentoAction,
    {},
  );
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {defaultValues?.id ? <input type="hidden" name="id" value={defaultValues.id} /> : null}

      <Field label="Cliente" error={errors?.clienteId} required>
        <Select
          name="clienteId"
          required
          defaultValue={defaultValues?.clienteId ?? ""}
          disabled={clientes.length === 0}
        >
          <option value="" disabled>
            {clientes.length === 0 ? "Nenhum cliente cadastrado" : "Selecione um cliente…"}
          </option>
          {clientes.map((cliente) => (
            <option key={cliente.id} value={cliente.id}>
              {cliente.nome}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Serviço" error={errors?.servico} required>
        <Select name="servico" required defaultValue={defaultValues?.servico ?? "corte"}>
          {SERVICOS.map((servico) => (
            <option key={servico.id} value={servico.id}>
              {servico.nome} · {formatDuration(servico.duracaoMin)} ·{" "}
              {formatCurrency(servico.precoCentavos)}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Data" error={errors?.data} required>
          <Input type="date" name="data" required defaultValue={defaultValues?.data ?? ""} />
        </Field>
        <Field label="Horário" error={errors?.horario} required hint="De 15 em 15 minutos">
          <Input
            type="time"
            name="horario"
            required
            step={900}
            defaultValue={defaultValues?.horario ?? ""}
          />
        </Field>
      </div>

      <Field label="Status" error={errors?.status} required>
        <Select name="status" required defaultValue={defaultValues?.status ?? "confirmado"}>
          {STATUS_AGENDAMENTO.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Observação (opcional)" error={errors?.observacao}>
        <Textarea
          name="observacao"
          maxLength={300}
          placeholder="Ex.: cliente prefere o horário da manhã"
          defaultValue={defaultValues?.observacao ?? ""}
        />
      </Field>

      {state.message && !state.ok ? (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-950 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : submitLabel}
        </Button>
        <Link href="/agenda">
          <Button variant="secondary" type="button">
            Voltar
          </Button>
        </Link>
      </div>
    </form>
  );
}
