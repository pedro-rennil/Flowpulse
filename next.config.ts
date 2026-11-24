import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança estáticos (X-Powered-By removido, etc.) vivem aqui.
 * A Content-Security-Policy exige nonce por request e é aplicada em `src/proxy.ts`.
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
