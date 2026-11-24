/**
 * RBAC — matriz de permissões por papel.
 * Camada fina de autorização usada em Server Actions/rotas/páginas.
 * O middleware (src/proxy.ts) faz a guarda grossa por rota; `can()` faz a fina.
 */
export type Role = "admin" | "operador" | "viewer";

export type Permission =
  | "agenda:read"
  | "agenda:write"
  | "clientes:read"
  | "clientes:write"
  | "config:manage";

const ALL_PERMISSIONS: readonly Permission[] = [
  "agenda:read",
  "agenda:write",
  "clientes:read",
  "clientes:write",
  "config:manage",
];

const PERMISSIONS_BY_ROLE: Record<Role, readonly Permission[]> = {
  admin: ALL_PERMISSIONS,
  operador: ["agenda:read", "agenda:write", "clientes:read", "clientes:write"],
  viewer: ["agenda:read", "clientes:read"],
};

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  operador: "Operador",
  viewer: "Visualizador",
};

export const ALL_ROLES: readonly Role[] = ["admin", "operador", "viewer"];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ALL_ROLES as readonly string[]).includes(value);
}

/** Verificação de permissão pura (sem I/O) — testável sem request. */
export function can(role: Role, permission: Permission): boolean {
  return PERMISSIONS_BY_ROLE[role].includes(permission);
}

export function permissionsFor(role: Role): readonly Permission[] {
  return PERMISSIONS_BY_ROLE[role];
}
