"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { addDays, toDateKey } from "@/lib/format/date";
import { STATUS_AGENDAMENTO, type StatusAgendamento } from "@/types/domain";

const STATUS_LABELS: Record<StatusAgendamento, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export interface AgendaFiltersProps {
  readonly initialDate: string;
  readonly initialStatus?: StatusAgendamento;
  readonly initialQ: string;
}

/**
 * Filtros sincronizados com a URL (estado compartilhável/recarregável).
 * A busca usa debounce; navegações usam `router.replace` (última escrita vence),
 * então respostas fora de ordem não sobrescrevem filtros mais recentes.
 */
export function AgendaFilters({
  initialDate,
  initialStatus,
  initialQ,
}: AgendaFiltersProps): React.ReactElement {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Data/status são controlados pela URL (fonte única) — sem estado local
  // espelhado, o filtro nunca dessincroniza do endereço compartilhável.
  const date = initialDate;
  const status = initialStatus ?? "";
  const [query, setQuery] = useState(initialQ);
  const debouncedQuery = useDebouncedValue(query, 300);

  const apply = useCallback(
    (patch: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const currentQ = searchParams.get("q") ?? "";
  useEffect(() => {
    if (debouncedQuery === currentQ) return;
    apply({ q: debouncedQuery, page: "1" });
  }, [debouncedQuery, currentQ, apply]);

  const todayKey = toDateKey(new Date());
  const hasFilters = Boolean(initialStatus) || Boolean(initialQ) || initialDate !== todayKey;

  function changeDate(nextDate: string): void {
    apply({ date: nextDate, page: "1" });
  }

  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-raised p-3 sm:flex-row sm:items-center">
      {/* Navegação de data */}
      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="icon"
          aria-label="Dia anterior"
          onClick={() => changeDate(addDays(date, -1))}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Input
          type="date"
          value={date}
          aria-label="Data da agenda"
          onChange={(event) => changeDate(event.target.value)}
          className="h-10 w-40"
        />
        <Button
          variant="secondary"
          size="icon"
          aria-label="Próximo dia"
          onClick={() => changeDate(addDays(date, 1))}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
        {date !== todayKey ? (
          <Button variant="ghost" size="sm" onClick={() => changeDate(todayKey)}>
            Hoje
          </Button>
        ) : null}
      </div>

      {/* Status */}
      <div className="w-full sm:w-44">
        <Select
          value={status}
          aria-label="Filtrar por status"
          onChange={(event) => {
            apply({ status: event.target.value, page: "1" });
          }}
        >
          <option value="">Todos os status</option>
          {STATUS_AGENDAMENTO.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
      </div>

      {/* Busca (debounce) */}
      <div className="relative flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
        />
        <Input
          type="search"
          value={query}
          aria-label="Buscar por nome do cliente"
          placeholder="Buscar cliente…"
          maxLength={100}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
        />
      </div>

      {hasFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setQuery("");
            router.replace(pathname, { scroll: false });
          }}
        >
          <X aria-hidden="true" />
          Limpar
        </Button>
      ) : null}
    </div>
  );
}
