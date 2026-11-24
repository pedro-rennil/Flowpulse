import "server-only";
import type { Role } from "@/auth/rbac";
import type { SessionUser } from "@/auth/types";

/**
 * Contexto de repositório derivado da sessão.
 * Toda leitura/escopa passa por ele — defesa contra IDOR (escopo por unidade).
 */
export interface RepositoryContext {
  readonly userId: string;
  readonly role: Role;
  readonly unidade: string;
}

/** Ponte sessão → contexto de dados (mantém services desacoplados de auth). */
export function toRepositoryContext(user: SessionUser): RepositoryContext {
  return { userId: user.id, role: user.role, unidade: user.unidade };
}
