import "server-only";
import type { Result } from "@/lib/core/result";
import type { Cliente, Paginated } from "@/types/domain";
import type { RepositoryContext } from "@/services/ports/context";

export interface ClienteListQuery {
  readonly q?: string;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface ClienteInput {
  readonly nome: string;
  readonly telefone: string;
  readonly email?: string | null;
  readonly observacao?: string | null;
}

export interface ClienteReader {
  list(query: ClienteListQuery, ctx: RepositoryContext): Promise<Result<Paginated<Cliente>>>;
  getById(id: string, ctx: RepositoryContext): Promise<Result<Cliente>>;
}

export interface ClienteWriter {
  create(input: ClienteInput, ctx: RepositoryContext): Promise<Result<Cliente>>;
  update(
    id: string,
    input: ClienteInput,
    ctx: RepositoryContext,
  ): Promise<Result<Cliente>>;
}

export interface ClienteRepository extends ClienteReader, ClienteWriter {}
