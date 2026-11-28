/** Tipos de domínio do FlowPulse — independentes de UI e de persistência. */

export const STATUS_AGENDAMENTO = ["pendente", "confirmado", "concluido", "cancelado"] as const;

export type StatusAgendamento = (typeof STATUS_AGENDAMENTO)[number];

export type ServicoId = (typeof SERVICO_IDS)[number];

export const SERVICO_IDS = ["corte", "barba", "corte-barba", "escova", "tratamento"] as const;

export interface ServicoDef {
  readonly id: ServicoId;
  readonly nome: string;
  readonly duracaoMin: number;
  readonly precoCentavos: number;
}

/** Catálogo de serviços — fonte única de preço/duração (evita números soltos). */
export const SERVICOS: readonly ServicoDef[] = [
  { id: "corte", nome: "Corte", duracaoMin: 45, precoCentavos: 4500 },
  { id: "barba", nome: "Barba", duracaoMin: 30, precoCentavos: 3000 },
  { id: "corte-barba", nome: "Corte + barba", duracaoMin: 60, precoCentavos: 6500 },
  { id: "escova", nome: "Escova", duracaoMin: 40, precoCentavos: 4000 },
  { id: "tratamento", nome: "Tratamento capilar", duracaoMin: 50, precoCentavos: 5500 },
];

export function findServico(id: ServicoId): ServicoDef {
  const servico = SERVICOS.find((item) => item.id === id);
  // Defesa em profundidade: o schema já garante o id, aqui falha cedo.
  if (!servico) throw new Error(`Serviço desconhecido: ${id}`);
  return servico;
}

/**
 * Expediente do estabelecimento — fonte única de validação e exibição
 * (landing e Configurações leem daqui; não repetir horários em texto solto).
 * O fechamento é inclusivo: 19:00 é um horário válido de início.
 */
export const EXPEDIENTE = { inicio: "08:00", fim: "19:00" } as const;

/**
 * Horário de início dentro do expediente. Assume HH:MM já validado
 * (`timeSchema` cuida do formato) e usa comparação lexicográfica,
 * que é correta para horas com zero à esquerda.
 */
export function isDentroDoExpediente(horario: string): boolean {
  return horario >= EXPEDIENTE.inicio && horario <= EXPEDIENTE.fim;
}

export interface Cliente {
  readonly id: string;
  readonly nome: string;
  readonly telefone: string;
  readonly email: string | null;
  readonly observacao: string | null;
  readonly unidade: string;
  readonly criadoEm: string; // ISO datetime
}

export interface Agendamento {
  readonly id: string;
  readonly clienteId: string;
  readonly clienteNome: string;
  readonly servico: ServicoId;
  readonly data: string; // YYYY-MM-DD (local)
  readonly horario: string; // HH:mm
  readonly status: StatusAgendamento;
  readonly precoCentavos: number;
  readonly duracaoMin: number;
  readonly observacao: string | null;
  readonly unidade: string;
  readonly criadoEm: string; // ISO datetime
}

/** Página de resultados para listas (padrão único de paginação). */
export interface Paginated<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
}
