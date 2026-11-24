"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Erro fatal (quebrou o próprio layout): precisa renderizar html/body. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.ReactElement {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#09090b", color: "#fafafa" }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            padding: "1.5rem",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Erro inesperado</h1>
          <p style={{ fontSize: "0.9rem", color: "#a1a1aa", maxWidth: "28rem" }}>
            A aplicação encontrou um problema crítico. Tente recarregar — se persistir, entre em
            contato com o suporte informando o código abaixo.
          </p>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Button onClick={reset}>Tentar novamente</Button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "2.5rem",
                padding: "0 1rem",
                borderRadius: "0.375rem",
                border: "1px solid #3f3f46",
                color: "#fafafa",
                fontSize: "0.875rem",
                textDecoration: "none",
              }}
            >
              Voltar ao início
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
