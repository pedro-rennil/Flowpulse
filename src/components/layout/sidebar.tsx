"use client";

import { Activity } from "lucide-react";
import { cn } from "@/lib/core/cn";
import { NavLinks } from "@/components/layout/nav-links";
import { siteConfig } from "@/config/site";
import { navItems } from "@/config/nav";

export interface SidebarProps {
  /**
   * Hrefs permitidos — calculados no servidor (AppShell) e passados como
   * dado serializável. Os itens completos (com ícones/funções) vivem no
   * módulo cliente `config/nav`; funções nunca cruzam a fronteira RSC.
   */
  readonly allowedHrefs: readonly string[];
  readonly unidade: string;
  readonly className?: string;
}

/** Sidebar fixa (desktop). No mobile o conteúdo vive no drawer do Topbar. */
export function Sidebar({ allowedHrefs, unidade, className }: SidebarProps): React.ReactElement {
  const visibleItems = navItems.filter((item) => allowedHrefs.includes(item.href));

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-border bg-raised lg:flex",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <span className="flex size-8 items-center justify-center rounded-md bg-brand-700 text-white">
          <Activity aria-hidden="true" className="size-4" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-fg">{siteConfig.name}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks items={visibleItems} />
      </div>

      <div className="border-t border-border px-5 py-3">
        <p className="truncate text-xs font-medium text-fg-muted" title={unidade}>
          {unidade}
        </p>
        <p className="text-xs text-fg-subtle">Unidade atual</p>
      </div>
    </aside>
  );
}
