import "server-only";
import { redirect } from "next/navigation";
import { can, type Permission } from "@/auth/rbac";
import { readSession, toSessionUser } from "@/auth/session";
import type { SessionUser } from "@/auth/types";

/**
 * Guardas de servidor (2ª camada de segurança).
 * O proxy faz a guarda grossa por prefixo; aqui validamos sessão e permissão
 * exatamente onde o dado é lido — nunca confiar só na UI.
 */
export async function requireSession(): Promise<SessionUser> {
  const session = await readSession();
  if (!session) redirect("/login");
  return toSessionUser(session);
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await requireSession();
  if (!can(user.role, permission)) redirect("/acesso-negado");
  return user;
}

/** Usado em páginas já protegidas pelo proxy: retorna null se a sessão caiu. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await readSession();
  return session ? toSessionUser(session) : null;
}
