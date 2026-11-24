"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Pencil, Phone, Search, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/feedback/empty-state";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { formatPhone } from "@/lib/format/phone";
import type { Cliente } from "@/types/domain";
import { ClienteForm, type ClienteFormValues } from "@/features/clientes/cliente-form";

export interface ClientesPanelProps {
  readonly items: readonly Cliente[];
  readonly initialQ: string;
  readonly canWrite: boolean;
}

type DrawerState = { readonly mode: "criar" } | { readonly mode: "editar"; readonly cliente: Cliente } | null;

/** Lista de clientes com busca na URL e drawer de cadastro/edição. */
export function ClientesPanel({ items, initialQ, canWrite }: ClientesPanelProps): React.ReactElement {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [query, setQuery] = useState(initialQ);
  const debouncedQuery = useDebouncedValue(query, 300);
  const [drawer, setDrawer] = useState<DrawerState>(null);

  const applyQuery = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set("q", value);
      else params.delete("q");
      params.delete("page");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const currentQ = searchParams.get("q") ?? "";
  useEffect(() => {
    if (debouncedQuery === currentQ) return;
    applyQuery(debouncedQuery);
  }, [debouncedQuery, currentQ, applyQuery]);

  function closeDrawer(): void {
    setDrawer(null);
    // Lista vem do servidor → atualiza em background sem piscar a página.
    startTransition(() => router.refresh());
  }

  const formValues: ClienteFormValues | undefined =
    drawer?.mode === "editar"
      ? {
          id: drawer.cliente.id,
          nome: drawer.cliente.nome,
          telefone: drawer.cliente.telefone,
          email: drawer.cliente.email ?? "",
          observacao: drawer.cliente.observacao ?? "",
        }
      : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <Input
            type="search"
            value={query}
            aria-label="Buscar clientes por nome ou telefone"
            placeholder="Buscar por nome ou telefone…"
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
        {canWrite ? (
          <Button onClick={() => setDrawer({ mode: "criar" })}>
            <UserPlus aria-hidden="true" />
            Novo cliente
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum cliente encontrado"
          description={
            initialQ
              ? "Tente outro termo de busca — a busca ignora acentos e caixa."
              : "Cadastre o primeiro cliente para começar a agendar."
          }
          action={
            canWrite && !initialQ
              ? {
                  label: "Novo cliente",
                  onClick: () => setDrawer({ mode: "criar" }),
                }
              : undefined
          }
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((cliente) => (
            <li
              key={cliente.id}
              className="flex flex-col gap-3 rounded-card border border-border bg-raised p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-fg">{cliente.nome}</p>
                  <a
                    href={`tel:${cliente.telefone}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-brand-700 dark:hover:text-brand-300"
                  >
                    <Phone aria-hidden="true" className="size-3.5" />
                    {formatPhone(cliente.telefone)}
                  </a>
                </div>
                {canWrite ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${cliente.nome}`}
                    onClick={() => setDrawer({ mode: "editar", cliente })}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              {cliente.email ? (
                <p className="truncate text-xs text-fg-subtle">{cliente.email}</p>
              ) : null}
              {cliente.observacao ? (
                <p className="text-xs text-fg-muted">{cliente.observacao}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={drawer !== null}
        onClose={() => setDrawer(null)}
        side="right"
        title={drawer?.mode === "editar" ? "Editar cliente" : "Novo cliente"}
        description={
          drawer?.mode === "editar"
            ? "Atualize os dados cadastrais deste cliente."
            : "Cadastre um cliente para usá-lo na agenda."
        }
      >
        <ClienteForm
          key={drawer?.mode === "editar" ? drawer.cliente.id : "novo"}
          defaultValues={formValues}
          submitLabel={drawer?.mode === "editar" ? "Salvar alterações" : "Cadastrar cliente"}
          onSuccess={closeDrawer}
        />
      </Modal>
    </div>
  );
}
