// @vitest-environment node
import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { SESSION_COOKIE, verifySessionToken } from "@/auth/session";

/** Cria um JWT com o mesmo segredo/issuer/audience do app (ou variantes). */
async function signToken(
  options: {
    payload?: Record<string, unknown>;
    issuer?: string;
    audience?: string;
    secret?: string;
    expiresAt?: string | number;
  } = {},
): Promise<string> {
  const secret = options.secret ?? process.env.JWT_SECRET!;
  return new SignJWT({
    name: "Ana Admin",
    email: "ana@flowpulse.dev",
    role: "admin",
    unidade: "Barbearia Centro",
    ...options.payload,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("usr-01")
    .setIssuer(options.issuer ?? "flowpulse")
    .setAudience(options.audience ?? "flowpulse-web")
    .setIssuedAt()
    .setExpirationTime(options.expiresAt ?? "1h")
    .sign(new TextEncoder().encode(secret));
}

describe("verifySessionToken", () => {
  it("aceita um token assinado pelo app", async () => {
    const payload = await verifySessionToken(await signToken());

    expect(payload).not.toBeNull();
    expect(payload?.sub).toBe("usr-01");
    expect(payload?.role).toBe("admin");
    expect(SESSION_COOKIE).toBe("flowpulse_session");
  });

  it("rejeita token ausente", async () => {
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken(null)).toBeNull();
    expect(await verifySessionToken("")).toBeNull();
  });

  it("rejeita assinatura forjada (segredo diferente)", async () => {
    const forged = await signToken({ secret: "outro-segredo-com-32-caracteres-!!!-qualquer" });

    expect(await verifySessionToken(forged)).toBeNull();
  });

  it("rejeita issuer diferente (token de outra origem)", async () => {
    const token = await signToken({ issuer: "flowpulse-evil" });

    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejeita audience diferente (não era para este app)", async () => {
    const token = await signToken({ audience: "outro-app" });

    expect(await verifySessionToken(token)).toBeNull();
  });

  it("rejeita token expirado", async () => {
    const expired = await signToken({ expiresAt: Math.floor(Date.now() / 1000) - 60 });

    expect(await verifySessionToken(expired)).toBeNull();
  });

  it("rejeita payload fora do schema", async () => {
    const semUnidade = await signToken({ payload: { unidade: undefined } });
    const papelInvalido = await signToken({ payload: { role: "superuser" } });

    expect(await verifySessionToken(semUnidade)).toBeNull();
    expect(await verifySessionToken(papelInvalido)).toBeNull();
  });
});
