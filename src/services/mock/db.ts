import "server-only";
import { createSeed, type MockDb } from "@/services/mock/seed";

/**
 * Banco mockado em memória (singleton por processo).
 * Substituir por um adapter HTTP/ORM real = trocar este módulo no registry.
 */
/**
 * Configuração do banco mock.
 * Mutável de propósito: os testes ajustam latência/falha sem repetir os
 * mecanismos de injeção em cada repositório (seam único de teste).
 */
export interface MockConfig {
  /** Latência simulada para exercitar skeletons de forma realista. */
  latencyMs: number;
  /** 0 = nunca falha. Suba para ~0.3 e recarregue para demo do estado de erro. */
  failureRate: number;
}

export const MOCK_CONFIG: MockConfig = {
  latencyMs: 150,
  failureRate: 0,
};

let database: MockDb | null = null;

export function getMockDb(): MockDb {
  if (!database) database = createSeed();
  return database;
}

export function simulateLatency(): Promise<void> {
  if (MOCK_CONFIG.latencyMs <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, MOCK_CONFIG.latencyMs));
}

/** Permite testar/demonstrar o estado de erro sem quebrar o código. */
export function shouldSimulateFailure(): boolean {
  return MOCK_CONFIG.failureRate > 0 && Math.random() < MOCK_CONFIG.failureRate;
}
