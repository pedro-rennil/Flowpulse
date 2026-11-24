"use client";

import { ErrorState } from "@/components/feedback/error-state";

/**
 * Erro de renderização no nível da raiz.
 * Mensagem genérica proposital: nunca exibir stack trace ou detalhe interno.
 */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.ReactElement {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <ErrorState
        title="Algo saiu do trilho"
        message="Não conseguimos exibir esta página. Tente novamente — se persistir, volte para o início."
        onRetry={reset}
        className="max-w-md"
      />
      <span className="sr-only">{error.digest ? `Erro ${error.digest}` : ""}</span>
    </div>
  );
}
