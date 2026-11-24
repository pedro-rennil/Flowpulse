import type { ReactNode } from "react";
import { requireSession } from "@/auth/guards";
import { can } from "@/auth/rbac";
import { navItems } from "@/config/nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

/**
 * Shell do painel autenticado:
 * 1. guarda de sessão no servidor (redirect para /login);
 * 2. filtra navegação por permissão no servidor;
 * 3. monta sidebar/topbar com os itens permitidos.
 */
export async function AppShell({ children }: { children: ReactNode }): Promise<React.ReactElement> {
  const user = await requireSession();

  // Só dados serializáveis cruzam a fronteira para os componentes cliente:
  // os itens completos (com ícones) são importados do módulo `config/nav`
  // do lado do cliente. Funções nunca são passadas como props RSC.
  const allowedHrefs = navItems
    .filter((item) => !item.requiredPermission || can(user.role, item.requiredPermission))
    .map((item) => item.href);

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar allowedHrefs={allowedHrefs} unidade={user.unidade} className="hidden lg:flex" />
      <div className="lg:pl-64">
        <Topbar user={user} allowedHrefs={allowedHrefs} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
