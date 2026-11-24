import type { Role } from "@/auth/rbac";

/**
 * Forma serializável da sessão vista por componentes (inclui client components).
 * Mantido fora de `auth/session.ts` para não arrastar `server-only` para o browser.
 */
export interface SessionUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: Role;
  readonly unidade: string;
}
