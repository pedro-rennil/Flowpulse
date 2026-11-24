import "server-only";
import { hashPassword } from "@/auth/passwords";
import type { AuthUser } from "@/services/ports/auth.repository";
import type { Agendamento, Cliente, ServicoId, StatusAgendamento } from "@/types/domain";
import { findServico } from "@/types/domain";
import { addDays, toDateKey } from "@/lib/format/date";

export const UNIDADE_PADRAO = "Barbearia Central";

export interface MockDb {
  readonly usuarios: AuthUser[];
  readonly clientes: Cliente[];
  readonly agendamentos: Agendamento[];
}

/** Escolhe um item de forma determinística (sem `!` nem cast). */
function pick<T>(items: readonly T[], index: number): T {
  const item = items[index % items.length];
  if (item === undefined) throw new Error("Seed: lista vazia.");
  return item;
}

const NOMES_CLIENTES = [
  "Camila Souza",
  "Rafael Lima",
  "Bruno Alves",
  "Marina Dias",
  "Diego Ramos",
  "Fernanda Castro",
  "Gustavo Pereira",
  "Larissa Moraes",
  "Thiago Barbosa",
  "Patrícia Nunes",
  "Rodrigo Tavares",
  "Beatriz Cardoso",
  "Vinícius Prado",
  "Amanda Ribeiro",
] as const;

const TELEFONES = [
  "11987654321",
  "11974112233",
  "11965887744",
  "11998123456",
  "11954321987",
  "11982223344",
  "11961118899",
  "11977553311",
  "11990112233",
  "11933445566",
  "11966778899",
  "11944556677",
  "11988990011",
  "11955667788",
] as const;

const HORARIOS = [
  "09:00",
  "09:45",
  "10:30",
  "11:15",
  "13:00",
  "13:45",
  "14:30",
  "15:15",
  "16:00",
  "16:45",
  "17:30",
] as const;

const CRIADO_EM = "2026-11-15T09:00:00.000Z";

function createUsuarios(): AuthUser[] {
  return [
    {
      id: "usr-admin",
      nome: "Ana Beatriz",
      email: "admin@flowpulse.dev",
      role: "admin",
      unidade: UNIDADE_PADRAO,
      // Credenciais demo documentadas no README — troque em produção.
      passwordHash: hashPassword("admin12345"),
    },
    {
      id: "usr-operador",
      nome: "Carlos Mendes",
      email: "operador@flowpulse.dev",
      role: "operador",
      unidade: UNIDADE_PADRAO,
      passwordHash: hashPassword("operador123"),
    },
    {
      id: "usr-viewer",
      nome: "Juliana Rocha",
      email: "viewer@flowpulse.dev",
      role: "viewer",
      unidade: UNIDADE_PADRAO,
      passwordHash: hashPassword("visualiza123"),
    },
  ];
}

function createClientes(): Cliente[] {
  return NOMES_CLIENTES.map((nome, index) => ({
    id: `cli-${String(index + 1).padStart(2, "0")}`,
    nome,
    telefone: pick(TELEFONES, index),
    email: index % 4 === 0 ? `${nome.split(" ")[0]?.toLowerCase() ?? "cliente"}@exemplo.com` : null,
    observacao: index === 0 ? "Prefere horários da manhã." : null,
    unidade: UNIDADE_PADRAO,
    criadoEm: CRIADO_EM,
  }));
}

function statusFor(offset: number, index: number): StatusAgendamento {
  if (offset < 0) return index % 5 === 4 ? "cancelado" : "concluido";
  if (offset === 0) {
    if (index < 2) return "concluido";
    return index % 3 === 2 ? "pendente" : "confirmado";
  }
  return index % 4 === 1 ? "pendente" : "confirmado";
}

function createAgendamentos(clientes: readonly Cliente[]): Agendamento[] {
  const hoje = toDateKey(new Date());
  const servicoCycle: readonly ServicoId[] = [
    "corte",
    "barba",
    "corte-barba",
    "escova",
    "tratamento",
    "corte",
    "corte-barba",
    "barba",
  ];
  const dayOffsets = [-2, -1, 0, 1, 2, 3];
  const items: Agendamento[] = [];
  let sequence = 0;

  for (const offset of dayOffsets) {
    const data = addDays(hoje, offset);
    const quantidade = offset === 0 ? 9 : 6;
    for (let index = 0; index < quantidade; index += 1) {
      const cliente = pick(clientes, sequence + index);
      const servico = findServico(pick(servicoCycle, sequence + index));
      const horario = pick(HORARIOS, index);
      items.push({
        id: `age-${String(sequence + index + 1).padStart(3, "0")}`,
        clienteId: cliente.id,
        clienteNome: cliente.nome,
        servico: servico.id,
        data,
        horario,
        status: statusFor(offset, index),
        precoCentavos: servico.precoCentavos,
        duracaoMin: servico.duracaoMin,
        observacao: index === 3 && offset === 0 ? "Chega 10 min antes." : null,
        unidade: UNIDADE_PADRAO,
        criadoEm: CRIADO_EM,
      });
    }
    sequence += quantidade;
  }

  return items;
}

/**
 * Seed determinístico (nomes/telefones fixos) com datas relativas ao dia atual,
 * para a demo estar sempre "viva". Preços vêm do catálogo — não são hardcoded.
 */
export function createSeed(): MockDb {
  const clientes = createClientes();
  return {
    usuarios: createUsuarios(),
    clientes,
    agendamentos: createAgendamentos(clientes),
  };
}
