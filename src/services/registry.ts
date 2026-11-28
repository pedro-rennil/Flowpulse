import "server-only";
import type { AgendamentoRepository } from "@/services/ports/agendamento.repository";
import type { ClienteRepository } from "@/services/ports/cliente.repository";
import type { AuthRepository } from "@/services/ports/auth.repository";
import { agendamentoRepository } from "@/services/mock/agendamento.repository";
import { clienteRepository } from "@/services/mock/cliente.repository";
import { authRepository } from "@/services/mock/auth.repository";

/**
 * Ponto único de escolha das implementações (DIP/OCP).
 * Trocar mock → API real = alterar apenas os retornos daqui e criar os
 * adapters `services/http/*` com a mesma assinatura das portas.
 */
export function getAgendamentoRepository(): AgendamentoRepository {
  return agendamentoRepository;
}

export function getClienteRepository(): ClienteRepository {
  return clienteRepository;
}

export function getAuthRepository(): AuthRepository {
  if (process.env.NODE_ENV === "production") {
    throw new Error("O repositório de autenticação mock não pode ser usado em produção.");
  }
  return authRepository;
}
