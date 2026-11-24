import "server-only";
import { z } from "zod";

/**
 * Variáveis de ambiente validadas em runtime.
 * Regras: segredos só no servidor; qualquer valor exposto ao cliente
 * precisa do prefixo NEXT_PUBLIC_ e deve ser declarado aqui.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  /** Assinatura do cookie de sessão. Mínimo 32 caracteres (HMAC forte). */
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET precisa de pelo menos 32 caracteres. Copie .env.example para .env.local."),
  /** URL pública usada em links canônicos/redirects (sem barra final). */
  APP_URL: z.url().default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/** Lê e valida o env uma única vez; falha rápido com mensagem acionável. */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    JWT_SECRET: process.env.JWT_SECRET,
    APP_URL: process.env.APP_URL,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Configuração de ambiente inválida — ${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
