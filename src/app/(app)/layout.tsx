import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ShellSkeleton } from "@/components/layout/shell-skeleton";

/**
 * Shell do painel autenticado.
 *
 * O AppShell lê a sessão (cookies) em tempo de request — com Cache Components
 * isso precisa ficar atrás de um <Suspense> (padrão do guia oficial de auth).
 * O fallback cobre o shell inteiro; as páginas filhas resolvem dentro da mesma
 * fronteira. Ver DECISOES.md.
 */
export default function AppLayout({ children }: { children: ReactNode }): React.ReactElement {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
