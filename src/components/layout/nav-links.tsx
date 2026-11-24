"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/core/cn";
import type { NavItem } from "@/config/nav";

export interface NavLinksProps {
  readonly items: readonly NavItem[];
  readonly onNavigate?: () => void;
  readonly className?: string;
}

/** Lista de navegação com estado ativo — usada no desktop e no drawer mobile. */
export function NavLinks({ items, onNavigate, className }: NavLinksProps): React.ReactElement {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className={cn("flex flex-col gap-1", className)}>
      {items.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-300"
                : "text-fg-muted hover:bg-muted hover:text-fg",
            )}
          >
            <item.icon aria-hidden="true" className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
