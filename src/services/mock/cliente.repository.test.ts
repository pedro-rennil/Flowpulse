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
    const semBusca = await clienteRepository.list({ pageSize: 50 }, ctx);
    expect(semBusca.ok).toBe(true);
    if (semBusca.ok) expect(semBusca.data.total).toBe(14); // seed completo

    // Consulta sem acento e em caixa alta deve achar o "Vinícius".
    const porAcento = await clienteRepository.list({ q: "VINICIUS" }, ctx);
    expect(porAcento.ok).toBe(true);
    if (porAcento.ok) {
      expect(porAcento.data.total).toBe(1); // e não devolver os demais 13
      expect(porAcento.data.items[0]?.nome).toBe("Vinícius Prado");
    }

    const porNome = await clienteRepository.list({ q: "camila" }, ctx);
    expect(porNome.ok).toBe(true);
    if (porNome.ok) {
      expect(porNome.data.total).toBe(1);
      expect(porNome.data.items[0]?.nome).toBe("Camila Souza");
    }
  });

  it("busca por telefone com formatação ou só dígitos", async () => {
    const formatado = await clienteRepository.list({ q: "(11) 98765-4321" }, ctx);
    expect(formatado.ok).toBe(true);
    if (formatado.ok) {
      expect(formatado.data.total).toBe(1);
      expect(formatado.data.items[0]?.telefone).toBe("11987654321");
    }

    const digitos = await clienteRepository.list({ q: "11987654321" }, ctx);
    expect(digitos.ok).toBe(true);
    if (digitos.ok) {
      expect(digitos.data.total).toBe(1);
      expect(digitos.data.items[0]?.nome).toBe("Camila Souza");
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

  it("limita o pageSize ao teto e trata página além do total", async () => {
    const semPaginacao = await clienteRepository.list({ pageSize: 999 }, ctx);
    expect(semPaginacao.ok).toBe(true);
    if (semPaginacao.ok) {
      expect(semPaginacao.data.pageSize).toBe(50); // teto aplicado
      expect(semPaginacao.data.items.length).toBe(14); // abaixo do teto, nada cortado
    }

    const alem = await clienteRepository.list({ pageSize: 5, page: 99 }, ctx);
    expect(alem.ok).toBe(true);
    if (alem.ok) {
      expect(alem.data.items).toHaveLength(0); // vazio, mas coerente
      expect(alem.data.total).toBe(14); // o total segue descrevendo o conjunto
      expect(alem.data.page).toBe(99);
    }

    const zero = await clienteRepository.list({ page: 0 }, ctx);
    expect(zero.ok).toBe(true);
    if (zero.ok) expect(zero.data.page).toBe(1); // página 0 vira 1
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

  it("permite o mesmo telefone em outra unidade", async () => {
    // A duplicidade é por tenant: outro mesmo número não pode bloquear cadastro.
    const result = await clienteRepository.create(
      {
        nome: "Cliente de Outra Unidade",
        telefone: "11987654321", // mesmo da Camila, mas unidade diferente
        email: null,
        observacao: null,
      },
      outroTenant,
    );

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.unidade).toBe(outroTenant.unidade);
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

  it("rejeita edição para telefone já usado por outro cliente", async () => {
    const created = await clienteRepository.create(
      { nome: "Cliente Com Duplicado", telefone: "11933334444", email: null, observacao: null },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Manter o próprio telefone na edição não pode contar como duplicata.
    const proprio = await clienteRepository.update(
      created.data.id,
      { nome: "Cliente Com Duplicado", telefone: "11933334444", email: null, observacao: null },
      ctx,
    );
    expect(proprio.ok).toBe(true);

    // Telefone de outro cliente (Camila, do seed) chega formatado: o adapter
    // precisa normalizar antes da checagem de duplicidade (defesa em profundidade).
    const conflito = await clienteRepository.update(
      created.data.id,
      { nome: "Cliente Com Duplicado", telefone: "(11) 98765-4321", email: null, observacao: null },
      ctx,
    );
    expect(conflito.ok).toBe(false);
    if (!conflito.ok) expect(conflito.error.code).toBe("CONFLICT");

    // O conflito não altera o registro: segue com o telefone original.
    const depois = await clienteRepository.getById(created.data.id, ctx);
    expect(depois.ok).toBe(true);
    if (depois.ok) expect(depois.data.telefone).toBe("11933334444");
  });
});
