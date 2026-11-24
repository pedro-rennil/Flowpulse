import "server-only";
import type { Result } from "@/lib/core/result";
import type {
  Agendamento,
  Paginated,
  ServicoId,
  StatusAgendamento,
} from "@/types/domain";
import type { RepositoryContext } from "@/services/ports/context";

export interface AgendamentoListQuery {
  readonly date?: string;
  readonly status?: StatusAgendamento;
  readonly q?: string;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface AgendamentoInput {
  readonly clienteId: string;
  readonly servico: ServicoId;
  readonly data: string;
  readonly horario: string;
  readonly status: StatusAgendamento;
  readonly observacao?: string | null;
}

/** ISP: leitores recebem só o que usam (páginas/listas). */
export interface AgendamentoReader {
  list(
    query: AgendamentoListQuery,
    ctx: RepositoryContext,
  ): Promise<Result<Paginated<Agendamento>>>;
  getById(id: string, ctx: RepositoryContext): Promise<Result<Agendamento>>;
}

/** Escritas ficam separadas — só Server Actions com permissão as chamam. */
export interface AgendamentoWriter {
  create(input: AgendamentoInput, ctx: RepositoryContext): Promise<Result<Agendamento>>;
  update(
    id: string,
    input: AgendamentoInput,
    ctx: RepositoryContext,
  ): Promise<Result<Agendamento>>;
  /** Operação dedicada de status (ex.: cancelar) sem reenviar o formulário. */
  setStatus(
    id: string,
    status: StatusAgendamento,
    ctx: RepositoryContext,
  ): Promise<Result<Agendamento>>;
}

export interface AgendamentoRepository extends AgendamentoReader, AgendamentoWriter {}
