import { Badge } from "@/components/ui/badge";
import type { StatusAgendamento } from "@/types/domain";

const STATUS_META: Record<
  StatusAgendamento,
  { readonly label: string; readonly variant: "warning" | "info" | "success" | "neutral" }
> = {
  pendente: { label: "Pendente", variant: "warning" },
  confirmado: { label: "Confirmado", variant: "info" },
  concluido: { label: "Concluído", variant: "success" },
  cancelado: { label: "Cancelado", variant: "neutral" },
};

/** Badge de status — única fonte de rótulo/cor por status. */
export function StatusBadge({ status }: { status: StatusAgendamento }): React.ReactElement {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
