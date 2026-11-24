"use client";

import { useState } from "react";
import { Activity, Menu } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { NavLinks } from "@/components/layout/nav-links";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { siteConfig } from "@/config/site";
import { navItems } from "@/config/nav";
import type { SessionUser } from "@/auth/types";

export interface TopbarProps {
  readonly user: SessionUser;
  /** Hrefs permitidos (serializáveis) — ver SidebarProps.allowedHrefs. */
  readonly allowedHrefs: readonly string[];
}

/** Barra superior: navegação mobile, identidade da unidade, tema e usuário. */
export function Topbar({ user, allowedHrefs }: TopbarProps): React.ReactElement {
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleItems = navItems.filter((item) => allowedHrefs.includes(item.href));

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menu de navegação"
          className="flex size-10 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>

        <div className="flex items-center gap-2 lg:hidden">
          <span className="flex size-7 items-center justify-center rounded-md bg-brand-700 text-white">
            <Activity aria-hidden="true" className="size-3.5" />
          </span>
          <span className="text-sm font-semibold text-fg">{siteConfig.name}</span>
        </div>

        <p className="hidden truncate text-sm text-fg-muted lg:block">
          {user.unidade}
        </p>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </div>

      <Modal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        side="left"
        title="Navegação"
        description={user.unidade}
        closeLabel="Fechar menu"
      >
        <NavLinks items={visibleItems} onNavigate={() => setMenuOpen(false)} className="pb-2" />
      </Modal>
    </header>
  );
}
