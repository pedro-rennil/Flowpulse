// @vitest-environment node
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { SignJWT } from "jose";
import { proxy } from "@/proxy";

/** JWT de sessão no mesmo formato do app (segredo do ambiente de teste). */
async function sessionToken(role: "admin" | "viewer"): Promise<string> {
  return new SignJWT({
    name: "Ana Admin",
    email: "ana@flowpulse.dev",
    role,
    unidade: "Barbearia Centro",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("usr-01")
    .setIssuer("flowpulse")
    .setAudience("flowpulse-web")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(process.env.JWT_SECRET!));
}

function request(path: string, token?: string): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: token ? { cookie: `flowpulse_session=${token}` } : {},
  });
}

describe("proxy — guardas de rota", () => {
  it("redireciona rota protegida sem sessão para /login com next", async () => {
    const res = await proxy(request("/dashboard"));

    expect(res.status).toBe(307);
    const location = res.headers.get("location") ?? "";
    expect(location).toContain("/login");
    expect(location).toContain("next=%2Fdashboard");
  });

  it("deixa a landing e o login passarem sem sessão", async () => {
    const landing = await proxy(request("/"));
    const login = await proxy(request("/login"));

    expect(landing.status).toBe(200);
    expect(login.status).toBe(200);
  });

  it("redireciona usuário já logado que tenta /login", async () => {
    const res = await proxy(request("/login", await sessionToken("viewer")));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/dashboard");
  });

  it("bloqueia rota admin para papel não-admin", async () => {
    const res = await proxy(request("/configuracoes", await sessionToken("viewer")));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/acesso-negado");
  });

  it("deixa admin acessar /configuracoes", async () => {
    const res = await proxy(request("/configuracoes", await sessionToken("admin")));

    expect(res.status).toBe(200);
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("content-security-policy")).toContain("nonce-");
  });
});

describe("proxy — headers de segurança", () => {
  it("aplica o pacote padrão em toda resposta", async () => {
    const res = await proxy(request("/dashboard", await sessionToken("admin")));

    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(res.headers.get("cross-origin-opener-policy")).toBe("same-origin");
    // NODE_ENV=test conta como dev: CSP com nonce e sem HSTS
    expect(res.headers.get("content-security-policy")).toContain("strict-dynamic");
    expect(res.headers.get("strict-transport-security")).toBeNull();
  });

  it("sem sessão a resposta de redirect também recebe os headers", async () => {
    const res = await proxy(request("/clientes"));

    expect(res.status).toBe(307);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
