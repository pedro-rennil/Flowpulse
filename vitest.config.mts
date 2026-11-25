import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Configuração do Vitest (Next 16 + Vitest 5).
 * Referência: guia oficial "How to set up Vitest with Next.js" (docs locais do Next).
 *
 * Observações:
 * - `resolve.tsconfigPaths` resolve o alias "@/..." igual ao TypeScript
 *   (recurso nativo do Vite 8 — dispensa o plugin vite-tsconfig-paths);
 * - `server-only` vira stub: o pacote real lança erro fora do runtime
 *   React Server (nos testes queremos importar os adaptadores mock);
 * - ambiente jsdom cobre DOM (Testing Library) e também as regras puras.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "server-only": fileURLToPath(new URL("./test/mocks/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}", "test/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/app/**",        // páginas dependem do runtime do Next (async Server Components)
        "src/proxy.ts",      // borda HTTP: testada via E2E
        "src/**/*.test.{ts,tsx}",
      ],
    },
  },
});
