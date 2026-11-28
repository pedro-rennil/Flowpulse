import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll, vi } from "vitest";

/**
 * Setup global dos testes.
 *
 * - matchMedia: inexistente no jsdom, usado pelo script anti-FOUC;
 * - JWT_SECRET: o schema de env exige >= 32 caracteres (falha rápido);
 * - cleanup: desmonta a árvore renderizada entre testes (isolamento).
 */
beforeAll(() => {
  // jsdom não tem matchMedia; testes em ambiente `node` pulam este trecho.
  if (typeof window !== "undefined") {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }

  process.env.JWT_SECRET ??=
    "test-only-secret-0000000000000000000000000000000000000000";
  process.env.APP_URL ??= "http://localhost:3000";
});

afterEach(() => {
  cleanup();
});
