import "server-only";
import { AppError } from "@/lib/core/errors";
import { err, ok, type Result } from "@/lib/core/result";
import { normalizeSearch } from "@/lib/format/search";
import type { Agendamento, Paginated, StatusAgendamento } from "@/types/domain";
import { findServico } from "@/types/domain";
import type {
  AgendamentoInput,
  AgendamentoListQuery,
  AgendamentoRepository,
} from "@/services/ports/agendamento.repository";
import type { RepositoryContext } from "@/services/ports/context";
import {
  getMockDb,
  shouldSimulateFailure,
  simulateLatency,
} from "@/services/mock/db";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

function clampPageSize(value: number | undefined): number {
  if (!value || value < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(value, MAX_PAGE_SIZE);
}

function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, pageSize, total: items.length };
}

function failure(): Result<never> {
  return err(AppError.internal(undefined, "mock: failureRate simulado"));
}

function scopeError(): Result<never> {
  // Resposta idêntica a "não existe": não revela existência de outro escopo.
  return err(AppError.notFound("Registro não encontrado."));
}

function sameSlot(
  agendamento: Agendamento,
  input: AgendamentoInput,
  unidade: string,
  excludeId?: string,
): boolean {
  return (
    agendamento.id !== excludeId &&
    agendamento.unidade === unidade &&
    agendamento.data === input.data &&
    agendamento.horario === input.horario &&
    agendamento.status !== "cancelado"
  );
}

/**
 * Adapter mock de agendamentos — implementa a porta `AgendamentoRepository`.
 * Regras de escopo (unidade) e conflito de horário são aplicadas aqui,
 * como faria um banco de dados real (índice único + where por tenant).
 */
export const agendamentoRepository: AgendamentoRepository = {
  async list(query: AgendamentoListQuery, ctx: RepositoryContext): Promise<Result<Paginated<Agendamento>>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const { agendamentos } = getMockDb();
      const q = query.q ? normalizeSearch(query.q) : "";

      let items = agendamentos.filter((agendamento) => {
        if (agendamento.unidade !== ctx.unidade) return false;
        if (query.date && agendamento.data !== query.date) return false;
        if (query.status && agendamento.status !== query.status) return false;
        if (q && !normalizeSearch(agendamento.clienteNome).includes(q)) return false;
        return true;
      });

      items = items.sort((a, b) =>
        a.data === b.data ? a.horario.localeCompare(b.horario) : a.data.localeCompare(b.data),
      );

      const page = Math.max(1, query.page ?? 1);
      const pageSize = clampPageSize(query.pageSize);
      return ok(paginate(items, page, pageSize));
    } catch (error) {
      return err(AppError.internal(error));
    }
  },

  async getById(id: string, ctx: RepositoryContext): Promise<Result<Agendamento>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    const found = getMockDb().agendamentos.find(
      (agendamento) => agendamento.id === id && agendamento.unidade === ctx.unidade,
    );
    if (!found) return scopeError();
    return ok(found);
  },

  async create(input: AgendamentoInput, ctx: RepositoryContext): Promise<Result<Agendamento>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const db = getMockDb();
      if (db.agendamentos.some((item) => sameSlot(item, input, ctx.unidade))) {
        return err(AppError.conflict("Já existe um agendamento ativo nesse horário."));
      }
      const cliente = db.clientes.find(
        (item) => item.id === input.clienteId && item.unidade === ctx.unidade,
      );
      if (!cliente) return err(AppError.notFound("Cliente não encontrado."));

      const servico = findServico(input.servico);
      const novo: Agendamento = {
        id: `age-${crypto.randomUUID().slice(0, 8)}`,
        clienteId: cliente.id,
        clienteNome: cliente.nome,
        servico: servico.id,
        data: input.data,
        horario: input.horario,
        status: input.status,
        precoCentavos: servico.precoCentavos,
        duracaoMin: servico.duracaoMin,
        observacao: input.observacao ?? null,
        unidade: ctx.unidade,
        criadoEm: new Date().toISOString(),
      };
      db.agendamentos.push(novo);
      return ok(novo);
    } catch (error) {
      return err(AppError.internal(error));
    }
  },

  async update(
    id: string,
    input: AgendamentoInput,
    ctx: RepositoryContext,
  ): Promise<Result<Agendamento>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const db = getMockDb();
      const index = db.agendamentos.findIndex(
        (item) => item.id === id && item.unidade === ctx.unidade,
      );
      const current = index >= 0 ? db.agendamentos[index] : undefined;
      if (!current || index < 0) return scopeError();

      if (db.agendamentos.some((item) => sameSlot(item, input, ctx.unidade, id))) {
        return err(AppError.conflict("Já existe um agendamento ativo nesse horário."));
      }
      const cliente = db.clientes.find(
        (item) => item.id === input.clienteId && item.unidade === ctx.unidade,
      );
      if (!cliente) return err(AppError.notFound("Cliente não encontrado."));

      const servico = findServico(input.servico);
      const atualizado: Agendamento = {
        ...current,
        clienteId: cliente.id,
        clienteNome: cliente.nome,
        servico: servico.id,
        data: input.data,
        horario: input.horario,
        status: input.status,
        precoCentavos: servico.precoCentavos,
        duracaoMin: servico.duracaoMin,
        observacao: input.observacao ?? null,
      };
      db.agendamentos[index] = atualizado;
      return ok(atualizado);
    } catch (error) {
      return err(AppError.internal(error));
    }
  },

  async setStatus(
    id: string,
    status: StatusAgendamento,
    ctx: RepositoryContext,
  ): Promise<Result<Agendamento>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    const db = getMockDb();
    const index = db.agendamentos.findIndex(
      (item) => item.id === id && item.unidade === ctx.unidade,
    );
    const current = index >= 0 ? db.agendamentos[index] : undefined;
    if (!current || index < 0) return scopeError();

    const atualizado: Agendamento = { ...current, status };
    db.agendamentos[index] = atualizado;
    return ok(atualizado);
  },
};
