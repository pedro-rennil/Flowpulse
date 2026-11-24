/**
 * Sanitiza um parâmetro de redirect interno (`?next=`).
 * Bloqueia open redirect: URLs absolutas, protocolos (javascript:, data:) e
 * contrabarra inicial (//evil.com).
 */
export function safeInternalPath(
  value: string | string[] | undefined | null,
  fallback = "/dashboard",
): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return fallback;
  if (candidate.length > 256) return fallback;
  if (!candidate.startsWith("/")) return fallback;
  if (candidate.startsWith("//") || candidate.startsWith("/\\")) return fallback;
  if (candidate.includes(":") || candidate.includes("\\")) return fallback;
  if (candidate.includes("//")) return fallback;
  return candidate;
}
