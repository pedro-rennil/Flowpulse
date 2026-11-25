import { beforeEach, describe, expect, it } from "vitest";
import { clienteRepository } from "@/services/mock/cliente.repository";
import { MOCK_CONFIG } from "@/services/mock/db";
import { UNIDADE_PADRAO } from "@/services/mock/seed";
import { toRepositoryContext } from "@/services/ports/context";
import type { SessionUser } from "@/auth/types";

const admin: SessionUser = {
  id: "usr-admin",
  name: "Ana Beatriz",
  email: "admin@flowpulse.dev",
  role: "admin",
  unidade: UNIDADE_PADRAO,
};

const ctx = toRepositoryContext(admin);
const outroTenant = {
  userId: "usr-operador",
  role: "operador" as const,
  unidade: "Unidade Exterior",
};

beforeEach(() => {
  MOCK_CONFIG.latencyMs = 0;
});

describe("clienteRepository.list", () => {
  it("busca por nome ignorando acentos e caixa", async () => {
    const result = await clienteRepository.list({ q: "camila" }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.length).toBeGreaterThan(0);
      expect(result.data.items.some((cliente) => cliente.nome === "Camila Souza")).toBe(true);
    }
  });

  it("busca por telefone", async () => {
    const result = await clienteRepository.list({ q: "11987654321" }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.some((cliente) => cliente.telefone === "11987654321")).toBe(true);
    }
  });

  it("ordena por nome (pt-BR)", async () => {
    const result = await clienteRepository.list({ pageSize: 50 }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const nomes = result.data.items.map((cliente) => cliente.nome);
      expect([...nomes].sort((a, b) => a.localeCompare(b, "pt-BR"))).toEqual(nomes);
    }
  });

  it("não devolve clientes de outra unidade", async () => {
    const result = await clienteRepository.list({}, outroTenant);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.total).toBe(0);
  });
});

describe("clienteRepository.create", () => {
  it("cadastra o cliente normalizando o telefone", async () => {
    const result = await clienteRepository.create(
      {
        nome: "Cliente de Teste",
        telefone: "(11) 4002-8922",
        email: "teste@exemplo.com",
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.telefone).toBe("1140028922");
      expect(result.data.unidade).toBe(UNIDADE_PADRAO);
      expect(result.data.email).toBe("teste@exemplo.com");
    }
  });

  it("rejeita telefone duplicado na mesma unidade", async () => {
    const result = await clienteRepository.create(
      {
        nome: "Outro Cliente",
        telefone: "11987654321", // já existe no seed (Camila Souza)
        email: null,
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("CONFLICT");
  });
});

describe("clienteRepository.update", () => {
  it("atualiza os dados do cliente", async () => {
    const created = await clienteRepository.create(
      {
        nome: "Cliente Editável",
        telefone: "11955556666",
        email: null,
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await clienteRepository.update(
      created.data.id,
      {
        nome: "Cliente Editado",
        telefone: "11955556666",
        email: "editado@exemplo.com",
        observacao: "Prefere manhã",
      },
      ctx,
    );

    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.nome).toBe("Cliente Editado");
      expect(updated.data.email).toBe("editado@exemplo.com");
      expect(updated.data.observacao).toBe("Prefere manhã");
    }
  });

  it("impede atualização de cliente de outra unidade", async () => {
    const created = await clienteRepository.create(
      {
        nome: "Cliente Isolado",
        telefone: "11944445555",
        email: null,
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const foreign = await clienteRepository.update(
      created.data.id,
      { nome: "Invadido", telefone: "11944445555", email: null, observacao: null },
      outroTenant,
    );

    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("NOT_FOUND");
  });
});
