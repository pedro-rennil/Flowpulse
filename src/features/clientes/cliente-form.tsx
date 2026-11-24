"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import { saveClienteAction, type ClienteActionState } from "@/features/clientes/actions";

export interface ClienteFormValues {
  readonly id?: string;
  readonly nome?: string;
  readonly telefone?: string;
  readonly email?: string;
  readonly observacao?: string;
}

export interface ClienteFormProps {
  readonly defaultValues?: ClienteFormValues;
  readonly submitLabel: string;
  /** Chamado após sucesso (fecha o drawer e atualiza a lista). */
  readonly onSuccess: () => void;
}

/** Formulário de cliente (criar/editar) para uso dentro do drawer. */
export function ClienteForm({
  defaultValues,
  submitLabel,
  onSuccess,
}: ClienteFormProps): React.ReactElement {
  const [state, formAction, pending] = useActionState<ClienteActionState, FormData>(
    saveClienteAction,
    {},
  );
  useActionToast(state);

  // Sucesso → notifica o pai (fecha drawer + refresh da lista).
  useEffect(() => {
    if (state.ok) onSuccess();
  }, [state, onSuccess]);

  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {defaultValues?.id ? <input type="hidden" name="id" value={defaultValues.id} /> : null}

      <Field label="Nome completo" error={errors?.nome} required>
        <Input
          name="nome"
          autoComplete="name"
          maxLength={80}
          required
          defaultValue={defaultValues?.nome ?? ""}
          placeholder="Ex.: Camila Souza"
        />
      </Field>

      <Field
        label="Telefone"
        error={errors?.telefone}
        required
        hint="DDD + número (10 ou 11 dígitos)"
      >
        <Input
          name="telefone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          required
          defaultValue={defaultValues?.telefone ?? ""}
          placeholder="(11) 98765-4321"
        />
      </Field>

      <Field label="E-mail (opcional)" error={errors?.email}>
        <Input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={160}
          defaultValue={defaultValues?.email ?? ""}
          placeholder="cliente@exemplo.com"
        />
      </Field>

      <Field label="Observação (opcional)" error={errors?.observacao}>
        <Textarea
          name="observacao"
          maxLength={300}
          placeholder="Ex.: prefere horários da manhã"
          defaultValue={defaultValues?.observacao ?? ""}
        />
      </Field>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
