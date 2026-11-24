import "server-only";
import type { Role } from "@/auth/rbac";

/** Usuário com credencial — NUNCA sai do servidor (não é serializável para client). */
export interface AuthUser {
  readonly id: string;
  readonly nome: string;
  readonly email: string;
  readonly role: Role;
  readonly unidade: string;
  readonly passwordHash: string;
}

export interface AuthRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findById(id: string): Promise<AuthUser | null>;
}
