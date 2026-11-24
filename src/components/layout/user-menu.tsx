"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { logoutAction } from "@/auth/actions";
import { ROLE_LABELS, type Role } from "@/auth/rbac";
import type { SessionUser } from "@/auth/types";
import { Badge } from "@/components/ui/badge";

const ROLE_BADGE_VARIANT: Record<Role, "brand" | "info" | "neutral"> = {
  admin: "brand",
  operador: "info",
  viewer: "neutral",
};

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/** Menu do usuário: dropdown acessível com papel visível e logout. */
export function UserMenu({ user }: { user: SessionUser }): React.ReactElement {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        containerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-muted"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-200">
          {initialsOf(user.name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-36 truncate text-sm font-medium text-fg">{user.name}</span>
          <span className="block text-xs text-fg-muted">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5 text-fg-subtle" />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Menu do usuário"
          className="absolute right-0 top-full z-50 mt-1.5 w-60 overflow-hidden rounded-card border border-border bg-raised shadow-popover animate-scale-in"
        >
          <div className="space-y-1.5 border-b border-border px-4 py-3">
            <p className="truncate text-sm font-medium text-fg" title={user.email}>
              {user.name}
            </p>
            <p className="truncate text-xs text-fg-muted" title={user.email}>
              {user.email}
            </p>
            <Badge variant={ROLE_BADGE_VARIANT[user.role]}>{ROLE_LABELS[user.role]}</Badge>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sair
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
