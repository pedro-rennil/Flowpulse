import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { z } from "zod";
import { getServerEnv } from "@/lib/core/env";
import type { SessionUser } from "@/auth/types";

export const SESSION_COOKIE = "flowpulse_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 horas
const JWT_ISSUER = "flowpulse";
const JWT_AUDIENCE = "flowpulse-web";

const sessionPayloadSchema = z.object({
  sub: z.string().min(1),
  name: z.string().min(1).max(120),
  email: z.email(),
  role: z.enum(["admin", "operador", "viewer"]),
  unidade: z.string().min(1).max(120),
  iat: z.number(),
  exp: z.number(),
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

async function getSigningKey(): Promise<Uint8Array> {
  return new TextEncoder().encode(getServerEnv().JWT_SECRET);
}

/** Cria o cookie de sessão httpOnly assinado (HS256) após autenticação. */
export async function createSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({
    name: user.name,
    email: user.email,
    role: user.role,
    unidade: user.unidade,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .sign(await getSigningKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

/**
 * Lê e valida a sessão atual.
 * Retorna null para: sem cookie, token forjado, expirado ou payload malformado.
 */
export async function readSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

/**
 * Verifica um token JWT de sessão (assinatura, issuer, audience e shape).
 * Função pura de I/O de token — usada também pelo proxy (guarda grossa).
 */
export async function verifySessionToken(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, await getSigningKey(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    const parsed = sessionPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    return parsed.data;
  } catch {
    // Assinatura inválida ou expirada: falha silenciosa e segura.
    return null;
  }
}

export function toSessionUser(payload: SessionPayload): SessionUser {
  return {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    unidade: payload.unidade,
  };
}

/** Remove o cookie de sessão (logout). */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
