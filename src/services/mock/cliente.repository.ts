import "server-only";
import { AppError } from "@/lib/core/errors";
import { err, ok, type Result } from "@/lib/core/result";
import { normalizeSearch } from "@/lib/format/search";
import { normalizePhone } from "@/lib/format/phone";
import type { Cliente, Paginated } from "@/types/domain";
import type {
  ClienteInput,
  ClienteListQuery,
  ClienteRepository,
} from "@/services/ports/cliente.repository";
import type { RepositoryContext } from "@/services/ports/context";
import {
  getMockDb,
  shouldSimulateFailure,
  simulateLatency,
} from "@/services/mock/db";

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 50;

function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, pageSize, total: items.length };
}

function failure(): Result<never> {
  return err(AppError.internal(undefined, "mock: failureRate simulado"));
}

function scopeError(): Result<never> {
  return err(AppError.notFound("Registro não encontrado."));
}

/** Adapter mock de clientes — escopo por unidade + busca tolerante a acento/caixa. */
export const clienteRepository: ClienteRepository = {
  async list(query: ClienteListQuery, ctx: RepositoryContext): Promise<Result<Paginated<Cliente>>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const { clientes } = getMockDb();
      const q = query.q ? normalizeSearch(query.q) : "";

      const items = clientes
        .filter((cliente) => {
          if (cliente.unidade !== ctx.unidade) return false;
          if (!q) return true;
          const digitos = q.replace(/\D/g, "");
          return (
            normalizeSearch(cliente.nome).includes(q) ||
            // Sem a checagem de dígitos, `includes("")` seria sempre verdadeiro
            // e toda consulta sem número devolveria a lista inteira.
            (digitos.length > 0 && cliente.telefone.includes(digitos))
          );
        })
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

      const page = Math.max(1, query.page ?? 1);
      const pageSize = Math.min(
        Math.max(1, query.pageSize ?? DEFAULT_PAGE_SIZE),
        MAX_PAGE_SIZE,
      );
      return ok(paginate(items, page, pageSize));
    } catch (error) {
      return err(AppError.internal(error));
    }
  },

  async getById(id: string, ctx: RepositoryContext): Promise<Result<Cliente>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    const found = getMockDb().clientes.find(
      (cliente) => cliente.id === id && cliente.unidade === ctx.unidade,
    );
    if (!found) return scopeError();
    return ok(found);
  },

  async create(input: ClienteInput, ctx: RepositoryContext): Promise<Result<Cliente>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const db = getMockDb();
      // Normaliza o telefone no repositório (defesa em profundidade): a action
      // já valida com Zod, mas o adapter não pode confiar nisso — sem isso,
      // "(11) 98765-4321" e "11987654321" passariam pela checagem de duplicidade.
      const telefone = normalizePhone(input.telefone) ?? input.telefone;
      const duplicado = db.clientes.some(
        (cliente) => cliente.unidade === ctx.unidade && cliente.telefone === telefone,
      );
      if (duplicado) {
        return err(AppError.conflict("Já existe um cliente com este telefone."));
      }

      const novo: Cliente = {
        id: `cli-${crypto.randomUUID().slice(0, 8)}`,
        nome: input.nome,
        telefone,
        email: input.email ?? null,
        observacao: input.observacao ?? null,
        unidade: ctx.unidade,
        criadoEm: new Date().toISOString(),
      };
      db.clientes.push(novo);
      return ok(novo);
    } catch (error) {
      return err(AppError.internal(error));
    }
  },

  async update(
    id: string,
    input: ClienteInput,
    ctx: RepositoryContext,
  ): Promise<Result<Cliente>> {
    await simulateLatency();
    if (shouldSimulateFailure()) return failure();

    try {
      const db = getMockDb();
      const index = db.clientes.findIndex(
        (cliente) => cliente.id === id && cliente.unidade === ctx.unidade,
      );
      const current = index >= 0 ? db.clientes[index] : undefined;
      if (!current || index < 0) return scopeError();

      const telefone = normalizePhone(input.telefone) ?? input.telefone;
      const duplicado = db.clientes.some(
        (cliente) =>
          cliente.id !== id &&
          cliente.unidade === ctx.unidade &&
          cliente.telefone === telefone,
      );
      if (duplicado) {
        return err(AppError.conflict("Já existe um cliente com este telefone."));
      }

      const atualizado: Cliente = {
        ...current,
        nome: input.nome,
        telefone,
        email: input.email ?? null,
        observacao: input.observacao ?? null,
      };
      db.clientes[index] = atualizado;
      return ok(atualizado);
    } catch (error) {
      return err(AppError.internal(error));
    }
  },
};
