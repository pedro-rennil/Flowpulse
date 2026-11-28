import { ShieldCheck } from "lucide-react";
import { requirePermission } from "@/auth/guards";
import { ALL_ROLES, ROLE_LABELS, permissionsFor, type Permission } from "@/auth/rbac";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { UNIDADE_PADRAO } from "@/services/mock/seed";
import { EXPEDIENTE } from "@/types/domain";

const PERMISSION_LABELS: Record<Permission, string> = {
  "agenda:read": "Ver agenda",
  "agenda:write": "Criar/editar agendamentos",
  "clientes:read": "Ver clientes",
  "clientes:write": "Cadastrar/editar clientes",
  "config:manage": "Gerenciar configurações",
};

export default async function ConfiguracoesPage(): Promise<React.ReactElement> {
  const user = await requirePermission("config:manage");

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Configurações"
        description="Preferências da unidade e matriz de permissões da equipe."
      />

      <section className="rounded-card border border-border bg-raised p-5">
        <h2 className="text-sm font-semibold text-fg-muted">Unidade</h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-fg-subtle">Nome</dt>
            <dd className="mt-0.5 font-medium text-fg">{UNIDADE_PADRAO}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-subtle">Seu acesso</dt>
            <dd className="mt-0.5">
              <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-fg-subtle">Horário de funcionamento</dt>
            <dd className="mt-0.5 font-medium text-fg">
              {EXPEDIENTE.inicio} – {EXPEDIENTE.fim} (seg a sáb)
            </dd>
          </div>
          <div>
            <dt className="text-xs text-fg-subtle">Fuso horário</dt>
            <dd className="mt-0.5 font-medium text-fg">America/Sao_Paulo</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs text-fg-muted">
          Demo com dados simulados — estes campos são somente leitura e viriam de um formulário
          persistido por um repositório de configurações.
        </p>
      </section>

      <section className="rounded-card border border-border bg-raised p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden="true" className="size-4 text-brand-700 dark:text-brand-300" />
          <h2 className="text-sm font-semibold text-fg-muted">
            Matriz de permissões (RBAC)
          </h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-border text-left text-xs font-semibold text-fg-muted">
              <tr>
                <th scope="col" className="py-2 pr-4">Permissão</th>
                {ALL_ROLES.map((role) => (
                  <th key={role} scope="col" className="py-2 pr-4">
                    {ROLE_LABELS[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(Object.keys(PERMISSION_LABELS) as Permission[]).map((permission) => (
                <tr key={permission}>
                  <th scope="row" className="py-2.5 pr-4 text-left font-normal text-fg">
                    {PERMISSION_LABELS[permission]}
                  </th>
                  {ALL_ROLES.map((role) => (
                    <td key={role} className="py-2.5 pr-4">
                      {permissionsFor(role).includes(permission) ? (
                        <Badge variant="success">Sim</Badge>
                      ) : (
                        <span className="text-xs text-fg-subtle">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
