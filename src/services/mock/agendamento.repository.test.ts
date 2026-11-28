import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { agendamentoRepository } from "@/services/mock/agendamento.repository";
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

/** Datas distantes do seed (que é relativo a hoje) — isolamento por teste. */
const DATA_A = "2030-01-10";
const DATA_B = "2030-01-11";
const DATA_C = "2030-01-12";

beforeEach(() => {
  MOCK_CONFIG.latencyMs = 0;
});

beforeAll(async () => {
  // Fixtures conhecidas: três agendamentos de Camila em DATA_A.
  for (const horario of ["08:00", "09:00", "10:00"]) {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-01",
        servico: "corte",
        data: DATA_A,
        horario,
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );
    if (!created.ok) throw new Error("fixture não criada");
  }

  // Controle adversário: mesmo dia, outro cliente e outro status. Sem ele os
  // testes de status/busca passariam mesmo com o filtro removido, porque o
  // único item do dia seria da Camila e todo "confirmado".
  const adversario = await agendamentoRepository.create(
    {
      clienteId: "cli-02",
      servico: "corte",
      data: DATA_A,
      horario: "11:00",
      status: "pendente",
      observacao: null,
    },
    ctx,
  );
  if (!adversario.ok) throw new Error("fixture adversária não criada");
});

describe("agendamentoRepository.list", () => {
  it("filtra por data", async () => {
    const result = await agendamentoRepository.list({ date: DATA_A }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.total).toBe(4); // 3 confirmados + 1 pendente do dia
      expect(result.data.items.every((item) => item.data === DATA_A)).toBe(true);
    }
  });

  it("filtra por status", async () => {
    // Controle negativo: o dia tem status misto — sem filtro, o total é 4.
    const semFiltro = await agendamentoRepository.list({ date: DATA_A }, ctx);
    expect(semFiltro.ok).toBe(true);
    if (semFiltro.ok) expect(semFiltro.data.total).toBe(4);

    const confirmados = await agendamentoRepository.list(
      { date: DATA_A, status: "confirmado" },
      ctx,
    );
    expect(confirmados.ok).toBe(true);
    if (confirmados.ok) {
      expect(confirmados.data.total).toBe(3); // exclui o pendente do dia
      expect(confirmados.data.items.every((item) => item.status === "confirmado")).toBe(true);
    }

    const pendentes = await agendamentoRepository.list({ date: DATA_A, status: "pendente" }, ctx);
    expect(pendentes.ok).toBe(true);
    if (pendentes.ok) expect(pendentes.data.total).toBe(1);
  });

  it("busca por nome ignorando acentos e caixa", async () => {
    // Controle negativo: o Rafael também tem agendamento em DATA_A.
    const semBusca = await agendamentoRepository.list({ date: DATA_A }, ctx);
    expect(semBusca.ok).toBe(true);
    if (semBusca.ok) expect(semBusca.data.total).toBe(4);

    const result = await agendamentoRepository.list({ date: DATA_A, q: "CAMILA" }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.total).toBe(3); // a busca precisa excluir o Rafael
      expect(result.data.items.every((item) => item.clienteNome.includes("Camila"))).toBe(true);
    }
  });

  it("pagina os resultados", async () => {
    const semPaginacao = await agendamentoRepository.list({ date: DATA_A }, ctx);

    const pagina1 = await agendamentoRepository.list({ date: DATA_A, pageSize: 2, page: 1 }, ctx);
    expect(pagina1.ok).toBe(true);
    if (pagina1.ok) {
      expect(pagina1.data.page).toBe(1);
      expect(pagina1.data.items.length).toBe(2);
      if (semPaginacao.ok) expect(pagina1.data.total).toBe(semPaginacao.data.total);
    }

    const pagina2 = await agendamentoRepository.list({ date: DATA_A, pageSize: 2, page: 2 }, ctx);
    expect(pagina2.ok).toBe(true);
    if (pagina2.ok) expect(pagina2.data.items.length).toBe(2);
  });

  it("limita o pageSize ao teto e trata página além do total", async () => {
    const semPaginacao = await agendamentoRepository.list({ date: DATA_A, pageSize: 999 }, ctx);
    expect(semPaginacao.ok).toBe(true);
    if (semPaginacao.ok) {
      expect(semPaginacao.data.pageSize).toBe(50); // teto aplicado
      expect(semPaginacao.data.items.length).toBe(4); // abaixo do teto, nada cortado
    }

    const alem = await agendamentoRepository.list({ date: DATA_A, pageSize: 2, page: 99 }, ctx);
    expect(alem.ok).toBe(true);
    if (alem.ok) {
      expect(alem.data.items).toHaveLength(0);
      expect(alem.data.total).toBe(4); // o total segue descrevendo o conjunto
      expect(alem.data.page).toBe(99);
    }

    const zero = await agendamentoRepository.list({ date: DATA_A, page: 0 }, ctx);
    expect(zero.ok).toBe(true);
    if (zero.ok) expect(zero.data.page).toBe(1); // página 0 vira 1
  });

  it("não devolve registros de outra unidade", async () => {
    const result = await agendamentoRepository.list({}, outroTenant);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.total).toBe(0);
  });
});

describe("agendamentoRepository.create", () => {
  it("cria o agendamento com preço e duração do catálogo", async () => {
    const result = await agendamentoRepository.create(
      {
        clienteId: "cli-02",
        servico: "corte-barba",
        data: DATA_B,
        horario: "08:00",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.precoCentavos).toBe(6500);
      expect(result.data.duracaoMin).toBe(60);
      expect(result.data.clienteNome).toBe("Rafael Lima");
      expect(result.data.unidade).toBe(UNIDADE_PADRAO);
    }
  });

  it("rejeita conflito de horário no mesmo slot", async () => {
    const input = {
      clienteId: "cli-03",
      servico: "corte" as const,
      data: DATA_B,
      horario: "09:30",
      status: "confirmado" as const,
      observacao: null,
    };

    const first = await agendamentoRepository.create(input, ctx);
    expect(first.ok).toBe(true);

    const second = await agendamentoRepository.create(input, ctx);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.code).toBe("CONFLICT");
  });

  it("rejeita cliente inexistente", async () => {
    const result = await agendamentoRepository.create(
      {
        clienteId: "cli-999",
        servico: "corte",
        data: DATA_B,
        horario: "11:30",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });
});

describe("agendamentoRepository.getById", () => {
  it("não revela registro de outra unidade", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-01",
        servico: "barba",
        data: DATA_B,
        horario: "12:30",
        status: "pendente",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const foreign = await agendamentoRepository.getById(created.data.id, outroTenant);
    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("NOT_FOUND");
  });
});

describe("agendamentoRepository.setStatus", () => {
  it("cancela o agendamento liberando o horário", async () => {
    const input = {
      clienteId: "cli-04",
      servico: "escova" as const,
      data: DATA_B,
      horario: "14:00",
      status: "confirmado" as const,
      observacao: null,
    };

    const created = await agendamentoRepository.create(input, ctx);
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const cancelled = await agendamentoRepository.setStatus(created.data.id, "cancelado", ctx);
    expect(cancelled.ok).toBe(true);
    if (cancelled.ok) expect(cancelled.data.status).toBe("cancelado");

    // Slot cancelado pode ser reutilizado (cancelado não ocupa horário).
    const reused = await agendamentoRepository.create(input, ctx);
    expect(reused.ok).toBe(true);
  });
});

describe("agendamentoRepository.update", () => {
  it("atualiza os campos do agendamento", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-05",
        servico: "corte",
        data: DATA_B,
        horario: "15:30",
        status: "pendente",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await agendamentoRepository.update(
      created.data.id,
      {
        clienteId: "cli-06",
        servico: "tratamento",
        data: DATA_B,
        horario: "16:00",
        status: "confirmado",
        observacao: "Trocou de horário",
      },
      ctx,
    );

    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.servico).toBe("tratamento");
      expect(updated.data.horario).toBe("16:00");
      expect(updated.data.precoCentavos).toBe(5500);
      expect(updated.data.clienteNome).toBe("Fernanda Castro");
    }
  });

  it("impede atualização vinda de outra unidade", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-07",
        servico: "corte",
        data: DATA_B,
        horario: "17:30",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const foreign = await agendamentoRepository.update(
      created.data.id,
      {
        clienteId: "cli-07",
        servico: "corte",
        data: DATA_B,
        horario: "18:00",
        status: "confirmado",
        observacao: null,
      },
      outroTenant,
    );

    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("NOT_FOUND");
  });

  it("impede mover para horário ocupado por outro agendamento", async () => {
    const base = {
      clienteId: "cli-08",
      servico: "corte" as const,
      data: DATA_C,
      status: "confirmado" as const,
      observacao: null,
    };

    const primeiro = await agendamentoRepository.create({ ...base, horario: "09:00" }, ctx);
    expect(primeiro.ok).toBe(true);
    const segundo = await agendamentoRepository.create({ ...base, horario: "10:00" }, ctx);
    expect(segundo.ok).toBe(true);
    if (!primeiro.ok || !segundo.ok) return;

    // Editar sem mudar o horário não pode conflitar consigo mesmo (excludeId).
    const semMudarHorario = await agendamentoRepository.update(
      segundo.data.id,
      { ...base, horario: "10:00" },
      ctx,
    );
    expect(semMudarHorario.ok).toBe(true);

    // Mover para o slot do primeiro agendamento → conflito.
    const conflito = await agendamentoRepository.update(
      segundo.data.id,
      { ...base, horario: "09:00" },
      ctx,
    );
    expect(conflito.ok).toBe(false);
    if (!conflito.ok) expect(conflito.error.code).toBe("CONFLICT");

    // O conflito não altera o registro: segue no horário original.
    const depois = await agendamentoRepository.getById(segundo.data.id, ctx);
    expect(depois.ok).toBe(true);
    if (depois.ok) expect(depois.data.horario).toBe("10:00");
  });
});
