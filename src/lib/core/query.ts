/** Leitura defensiva de query params (searchParams chega como string[]). */

export function queryString(
  value: string | string[] | undefined,
  maxLength = 120,
): string | undefined {
  const single = Array.isArray(value) ? value[0] : value;
  if (typeof single !== "string") return undefined;
  const trimmed = single.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

export function queryInt(
  value: string | string[] | undefined,
  options: { readonly min: number; readonly max: number; readonly fallback: number },
): number {
  const raw = queryString(value, 10);
  if (!raw) return options.fallback;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return options.fallback;
  return Math.min(Math.max(parsed, options.min), options.max);
}
