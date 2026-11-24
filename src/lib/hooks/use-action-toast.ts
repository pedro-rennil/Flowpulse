"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

export interface ActionFeedback {
  readonly ok?: boolean;
  readonly message?: string;
}

/**
 * Converte o estado retornado por uma Server Action em toast (sucesso/erro).
 * Depende da identidade do estado: cada dispatch gera um objeto novo, então
 * ações repetidas com a mesma mensagem continuam avisando o usuário.
 */
export function useActionToast(state: ActionFeedback): void {
  const lastState = useRef<ActionFeedback | null>(null);

  useEffect(() => {
    if (!state.message || state === lastState.current) return;
    lastState.current = state;

    if (state.ok) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);
}
