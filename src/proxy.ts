import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/auth/session";

/**
 * Camada de borda do app (Next 16: `proxy` substituiu `middleware`):
 * 1. Guardas grossas de rota (sessão + papel) antes de qualquer render;
 * 2. Headers de segurança, incluindo CSP com nonce por request.
 *
 * CSP: rotas dinâmicas recebem nonce + strict-dynamic (Next aplica o nonce
 * automaticamente durante a renderização). A landing é pré-renderizada no
 * build — sem request headers, não há como injetar nonce nela — por isso ela
 * recebe um CSP estático sem nonce. Detalhes do trade-off: DECISOES.md.
 */
const PUBLIC_PATHS = new Set(["/", "/login"]);
const ADMIN_ONLY_PATHS = new Set(["/configuracoes"]);

function normalize(value: string): string {
  return value.replace(/\s{2,}/g, " ").trim();
}

function buildContentSecurityPolicy(options: {
  readonly nonce: string;
  readonly isStaticShell: boolean;
  readonly isDev: boolean;
}): string {
  const { nonce, isStaticShell, isDev } = options;

  const common = [
    "default-src 'self'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "style-src 'self'",
    // Atributos style={} (ex.: global-error) — XSS via CSS é limitado ao estilo.
    "style-src-attr 'unsafe-inline'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (isStaticShell) {
    return normalize(
      [...common, "script-src 'self' 'unsafe-inline'"].join("; ") + ";",
    );
  }

  const scriptSrc = isDev
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`;
  const connectSrc = isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'";
  const upgrade = isDev ? "" : "upgrade-insecure-requests";

  return normalize([...common, scriptSrc, connectSrc, upgrade].join("; ") + ";");
}

function applySecurityHeaders(
  response: NextResponse,
  options: { readonly csp?: string; readonly isDev: boolean },
): void {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");

  if (options.csp) {
    response.headers.set("Content-Security-Policy", options.csp);
  }
  if (!options.isDev) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const isDev = process.env.NODE_ENV !== "production";
  const { pathname } = request.nextUrl;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  // 1ª camada de autorização: sessão válida + papel por rota.
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session && !PUBLIC_PATHS.has(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    const response = NextResponse.redirect(loginUrl);
    applySecurityHeaders(response, { isDev });
    return response;
  }

  if (session && pathname === "/login") {
    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    applySecurityHeaders(response, { isDev });
    return response;
  }

  const isForbidden = ADMIN_ONLY_PATHS.has(pathname) && session?.role !== "admin";
  if (!isForbidden) {
    const csp = buildContentSecurityPolicy({
      nonce,
      isStaticShell: pathname === "/",
      isDev,
    });
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    applySecurityHeaders(response, { csp, isDev });
    return response;
  }

  // Rota exclusiva de admin com sessão de outro papel → página de acesso negado.
  const deniedResponse = NextResponse.redirect(new URL("/acesso-negado", request.url));
  applySecurityHeaders(deniedResponse, { isDev });
  return deniedResponse;
}

export const config = {
  matcher: [
    {
      /*
       * Roda em todas as rotas de página, exceto assets estáticos e prefetch
       * (que não são documentos e não executam scripts).
       */
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
