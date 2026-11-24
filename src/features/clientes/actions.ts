"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/auth/guards";
import { logger } from "@/lib/core/logger";
import { toRepositoryContext } from "@/services/ports/context";
import { getClienteRepository } from "@/services/registry";
import { clienteSchema, type ClienteFormInput } from "@/features/clientes/schema";

export interface ClienteFieldErrors {
  nome?: string;
  telefone?: string;
  email?: string;
  observacao?: string;
}

export interface ClienteActionState {
  readonly ok?: boolean;
  readonly message?: string;
  readonly fieldErrors?: ClienteFieldErrors;
}

type FieldKey = keyof ClienteFieldErrors;
const FIELD_KEYS: readonly FieldKey[] = ["nome", "telefone", "email", "observacao"];

function toFieldErrors(issues: { path: readonly PropertyKey[]; message: string }[]): ClienteFieldErrors {
  const errors: ClienteFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && FIELD_KEYS.includes(key as FieldKey)) {
      errors[key as FieldKey] = issue.message;
    }
  }
  return errors;
}

function toRepositoryInput(input: ClienteFormInput) {
  return {
    nome: input.nome,
    telefone: input.telefone,
    email: input.email?.trim() || null,
    observacao: input.observacao || null,
  };
}

/**
 * Cria OU edita cliente (campo `id` define a operação).
 * Ao contrário da agenda, não faz redirect: o formulário vive num drawer e
 * o cliente fecha com feedback em toast + router.refresh().
 */
export async function saveClienteAction(
  _previous: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const user = await requirePermission("clientes:write");
  const ctx = toRepositoryContext(user);

  const parsed = clienteSchema.safeParse({
    id: formData.get("id") ?? undefined,
    nome: formData.get("nome"),
    telefone: formData.get("telefone"),
    email: formData.get("email") ?? "",
    observacao: formData.get("observacao") ?? "",
  });

  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.issues) };
  }

  const input = parsed.data;
  const isCreating = !input.id;
  const repository = getClienteRepository();
  const result = input.id
    ? await repository.update(input.id, toRepositoryInput(input), ctx)
    : await repository.create(toRepositoryInput(input), ctx);

  if (!result.ok) {
    if (result.error.code === "CONFLICT") {
      return { ok: false, message: result.error.publicMessage, fieldErrors: { telefone: result.error.publicMessage } };
    }
    if (result.error.code === "NOT_FOUND") {
      return { ok: false, message: result.error.publicMessage };
    }
    logger.error("cliente_save_failed", { code: result.error.code, userId: user.id });
    return { ok: false, message: result.error.publicMessage };
  }

  logger.info(isCreating ? "cliente_created" : "cliente_updated", {
    id: result.data.id,
    userId: user.id,
  });
  revalidatePath("/clientes");
  revalidatePath("/agenda");
  return { ok: true, message: isCreating ? "Cliente cadastrado." : "Cliente atualizado." };
}
