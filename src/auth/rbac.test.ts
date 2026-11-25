import { describe, expect, it } from "vitest";
import { ALL_ROLES, can, isRole, permissionsFor } from "@/auth/rbac";

describe("can", () => {
  it("dá todas as permissões ao admin", () => {
    expect(can("admin", "agenda:read")).toBe(true);
    expect(can("admin", "agenda:write")).toBe(true);
    expect(can("admin", "clientes:write")).toBe(true);
    expect(can("admin", "config:manage")).toBe(true);
  });

  it("permite ao operador operar agenda e clientes, mas não configurar", () => {
    expect(can("operador", "agenda:read")).toBe(true);
    expect(can("operador", "agenda:write")).toBe(true);
    expect(can("operador", "clientes:read")).toBe(true);
    expect(can("operador", "clientes:write")).toBe(true);
    expect(can("operador", "config:manage")).toBe(false);
  });

  it("restringe o visualizador a leitura", () => {
    expect(can("viewer", "agenda:read")).toBe(true);
    expect(can("viewer", "clientes:read")).toBe(true);
    expect(can("viewer", "agenda:write")).toBe(false);
    expect(can("viewer", "clientes:write")).toBe(false);
    expect(can("viewer", "config:manage")).toBe(false);
  });
});

describe("permissionsFor", () => {
  it("devolve a lista de permissões por papel", () => {
    expect(permissionsFor("viewer")).toHaveLength(2);
    expect(permissionsFor("admin").length).toBeGreaterThan(permissionsFor("operador").length);
  });
});

describe("isRole", () => {
  it("reconhece apenas papéis conhecidos", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("superadmin")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});

describe("matriz completa", () => {
  it("mantém os papéis em sincronia com as permissões", () => {
    for (const role of ALL_ROLES) {
      expect(permissionsFor(role).length).toBeGreaterThan(0);
    }
  });
});
