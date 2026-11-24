"use client";

import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/core/cn";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Portais só existem no cliente — lido como store externo (sem efeito + setState). */
function subscribeNoop(): () => void {
  return () => {};
}
function getMounted(): boolean {
  return true;
}
function getMountedOnServer(): boolean {
  return false;
}

export interface ModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly side?: "center" | "right" | "left";
  readonly className?: string;
  /** Rótulo acessível do botão de fechar (padrão: "Fechar"). */
  readonly closeLabel?: string;
}

/**
 * Modal acessível sem dependências externas:
 * - role="dialog" + aria-modal com label/descrição associados
 * - foco preso (Tab/Shift+Tab) e devolvido ao elemento que abriu
 * - fecha com Esc e clique no backdrop; trava o scroll do body
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  side = "center",
  className,
  closeLabel = "Fechar",
}: ModalProps): React.ReactElement | null {
  const mounted = useSyncExternalStore(subscribeNoop, getMounted, getMountedOnServer);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFirst = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (first ?? panel).focus();
    };
    // Aguarda a pintura para focar dentro do painel.
    const raf = requestAnimationFrame(focusFirst);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = bodyOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const panelPosition =
    side === "center"
      ? "inset-0 m-auto flex max-h-[90vh] w-full max-w-lg items-center justify-center p-4"
      : side === "right"
        ? "inset-y-0 right-0 flex h-full w-full max-w-md flex-col"
        : "inset-y-0 left-0 flex h-full w-full max-w-md flex-col";

  const panelAnimation =
    side === "center" ? "animate-scale-in" : side === "right" ? "animate-slide-in-right" : "animate-slide-in-left";

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-overlay animate-fade-in"
        onClick={onClose}
      />
      <div className={cn("absolute", panelPosition)}>
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          className={cn(
            "relative flex w-full flex-col overflow-hidden rounded-card border border-border bg-raised shadow-popover outline-none",
            panelAnimation,
            side === "center" && "max-h-[90vh]",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
            <div className="space-y-1">
              <h2 id={titleId} className="text-base font-semibold text-fg">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="text-sm text-fg-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="rounded-md p-1.5 text-fg-subtle transition-colors hover:bg-muted hover:text-fg"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
