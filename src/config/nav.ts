import type { LucideIcon } from "lucide-react";
import { CalendarDays, LayoutDashboard, Settings, Users } from "lucide-react";
import type { Permission } from "@/auth/rbac";

export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly description: string;
  readonly icon: LucideIcon;
  /** Se definido, o item exige esta permissão (filtrado no servidor e no cliente). */
  readonly requiredPermission?: Permission;
}

/** Navegação do painel — itens são filtrados por permissão no AppShell. */
export const navItems: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "Visão geral",
    description: "Indicadores do dia e próximos agendamentos",
    icon: LayoutDashboard,
  },
  {
    href: "/agenda",
    label: "Agenda",
    description: "Horários do dia, filtros e status",
    icon: CalendarDays,
  },
  {
    href: "/clientes",
    label: "Clientes",
    description: "Busca, histórico e cadastro",
    icon: Users,
  },
  {
    href: "/configuracoes",
    label: "Configurações",
    description: "Preferências da unidade (apenas admin)",
    icon: Settings,
    requiredPermission: "config:manage",
  },
];
