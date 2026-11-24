"use client";

import { ErrorState } from "@/components/feedback/error-state";

/**
 * Erro dentro do painel autenticado — mantém o shell visível.
 * Mensagem segura: stack/detalhes ficam no log do servidor.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.ReactElement {
  return (
    <div className="space-y-4">
      <ErrorState
        title="Não foi possível carregar esta página"
        message="Ocorreu um problema ao buscar os dados. Tente novamente — suas informações continuam salvas."
        onRetry={reset}
      />
      <span className="sr-only">{error.digest ? `Erro ${error.digest}` : ""}</span>
    </div>
  );
}
