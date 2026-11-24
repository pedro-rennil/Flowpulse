"use server";

import { redirect } from "next/navigation";
import { requirePermission } from "@/auth/guards";
import { toRepositoryContext } from "@/services/ports/context";
import { getAgendamentoRepository } from "@/services/registry";
import { isPastSlot } from "@/lib/format/date";
import { logger } from "@/lib/core/logger";
import type { AgendamentoInput } from "@/services/ports/agendamento.repository";
import { agendamentoSchema, type AgendamentoFormInput } from "@/features/agenda/schema";

export interface AgendamentoFieldErrors {
  clienteId?: string;
  servico?: string;
  data?: string;
  horario?: string;
  status?: string;
  observacao?: string;
}

export interface AgendamentoActionState {
  readonly ok?: boolean;
  readonly message?: string;
  readonly fieldErrors?: AgendamentoFieldErrors;
}

type FieldKey = keyof AgendamentoFieldErrors;

function toFieldErrors(issues: { path: readonly PropertyKey[]; message: string }[]): AgendamentoFieldErrors {
  const errors: AgendamentoFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && ["clienteId", "servico", "data", "horario", "status", "observacao"].includes(key)) {
      errors[key as FieldKey] = issue.message;
    }
  }
  return errors;
}

function toRepositoryInput(input: AgendamentoFormInput): AgendamentoInput {
  return {
    clienteId: input.clienteId,
    servico: input.servico,
    data: input.data,
    horario: input.horario,
    status: input.status,
    observacao: input.observacao || null,
  };
}

/**
 * Cria OU edita (campo `id` define a operação).
 * Sucesso → redirect para a agenda do dia; erro → estado com erros por campo.
 */
export async function saveAgendamentoAction(
  _previous: AgendamentoActionState,
  formData: FormData,
): Promise<AgendamentoActionState> {
  // Autorização no servidor, perto dos dados (nunca confiar na UI).
  const user = await requirePermission("agenda:write");
  const ctx = toRepositoryContext(user);

  const parsed = agendamentoSchema.safeParse({
    id: formData.get("id") ?? undefined,
    clienteId: formData.get("clienteId"),
    servico: formData.get("servico"),
    data: formData.get("data"),
    horario: formData.get("horario"),
    status: formData.get("status"),
    observacao: formData.get("observacao") ?? "",
  });

  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const input = parsed.data;
  const isCreating = !input.id;

  // Regra de negócio: agendamento ativo não pode ser criado no passado.
  const isActiveStatus = input.status === "pendente" || input.status === "confirmado";
  if (isActiveStatus && isPastSlot(input.data, input.horario)) {
    return {
      fieldErrors: {
        horario: "Este horário já passou. Escolha um horário futuro ou marque como concluído.",
      },
    };
  }

  const repository = getAgendamentoRepository();
  const result = input.id
    ? await repository.update(input.id, toRepositoryInput(input), ctx)
    : await repository.create(toRepositoryInput(input), ctx);

  if (!result.ok) {
    if (result.error.code === "CONFLICT" || result.error.code === "NOT_FOUND") {
      return {
        ok: false,
        message: result.error.publicMessage,
        fieldErrors:
          result.error.code === "CONFLICT"
            ? { horario: result.error.publicMessage }
            : { clienteId: result.error.publicMessage },
      };
    }
    logger.error("agendamento_save_failed", {
      code: result.error.code,
      userId: user.id,
    });
    return { ok: false, message: result.error.publicMessage };
  }

  logger.info(isCreating ? "agendamento_created" : "agendamento_updated", {
    id: result.data.id,
    userId: user.id,
  });

  redirect(`/agenda?date=${result.data.data}`);
}

/** Cancela (soft-delete por status) sem apagar o histórico. */
export async function cancelAgendamentoAction(
  _previous: AgendamentoActionState,
  formData: FormData,
): Promise<AgendamentoActionState> {
  const user = await requirePermission("agenda:write");
  const ctx = toRepositoryContext(user);

  const id = formData.get("id");
  if (typeof id !== "string" || !id.trim()) {
    return { ok: false, message: "Identificador inválido." };
  }

  const result = await getAgendamentoRepository().setStatus(id, "cancelado", ctx);
  if (!result.ok) {
    if (result.error.code === "NOT_FOUND") {
      return { ok: false, message: "Agendamento não encontrado." };
    }
    logger.error("agendamento_cancel_failed", { code: result.error.code, userId: user.id });
    return { ok: false, message: result.error.publicMessage };
  }

  logger.info("agendamento_cancelled", { id: result.data.id, userId: user.id });
  return { ok: true, message: "Agendamento cancelado." };
}
