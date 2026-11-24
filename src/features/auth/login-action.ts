"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "@/auth/passwords";
import { createSession } from "@/auth/session";
import { logger } from "@/lib/core/logger";
import { rateLimit } from "@/lib/core/rate-limit";
import { safeInternalPath } from "@/lib/core/safe-redirect";
import { getAuthRepository } from "@/services/registry";
import { loginSchema } from "@/features/auth/schema";

export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface LoginState {
  readonly formError?: string;
  readonly fieldErrors?: LoginFieldErrors;
}

const RATE_LIMIT_OPTIONS = { limit: 5, windowMs: 60_000 } as const;

/** Hash de referência: mantém o tempo de resposta igual quando o e-mail não existe. */
const DUMMY_HASH = hashPassword("timing-equalization-placeholder");

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const rawNext = formData.get("next");

  const parsed = loginSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
    next: typeof rawNext === "string" ? rawNext : undefined,
  });

  if (!parsed.success) {
    const fieldErrors: LoginFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email") fieldErrors.email = issue.message;
      if (key === "password") fieldErrors.password = issue.message;
    }
    return { fieldErrors, formError: "Revise os campos destacados." };
  }

  // Rate limit por IP (janela deslizante em memória — ver DECISOES.md).
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`login:${ip}`, RATE_LIMIT_OPTIONS);
  if (!limit.allowed) {
    logger.warn("login_rate_limited", { ip });
    return {
      formError: `Muitas tentativas de acesso. Tente novamente em ${limit.retryAfterSeconds}s.`,
    };
  }

  const user = await getAuthRepository().findByEmail(parsed.data.email);
  // Compara sempre (inclusive sem usuário) para não vazar existência por timing.
  const passwordOk = verifyPassword(
    parsed.data.password,
    user?.passwordHash ?? DUMMY_HASH,
  );

  if (!user || !passwordOk) {
    // Mensagem genérica por design: não revelar qual campo falhou (US-01).
    logger.warn("login_failed", { email: parsed.data.email });
    return { formError: "E-mail ou senha incorretos." };
  }

  await createSession({
    id: user.id,
    name: user.nome,
    email: user.email,
    role: user.role,
    unidade: user.unidade,
  });
  logger.info("login_success", { userId: user.id, role: user.role });

  // redirect() lança NEXT_REDIRECT — não envolver em try/catch.
  redirect(safeInternalPath(parsed.data.next));
}
