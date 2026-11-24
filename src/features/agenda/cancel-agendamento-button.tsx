"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { useActionToast } from "@/lib/hooks/use-action-toast";
import {
  cancelAgendamentoAction,
  type AgendamentoActionState,
} from "@/features/agenda/actions";

export interface CancelAgendamentoButtonProps {
  readonly agendamentoId: string;
  readonly clienteNome: string;
}

/** Cancela com confirmação explícita + feedback via toast. */
export function CancelAgendamentoButton({
  agendamentoId,
  clienteNome,
}: CancelAgendamentoButtonProps): React.ReactElement {
  const [state, formAction, pending] = useActionState<AgendamentoActionState, FormData>(
    cancelAgendamentoAction,
    {},
  );
  useActionToast(state);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Cancelar o agendamento de ${clienteNome}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={agendamentoId} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        {pending ? "Cancelando…" : "Cancelar"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {state.message ?? ""}
      </span>
    </form>
  );
}
