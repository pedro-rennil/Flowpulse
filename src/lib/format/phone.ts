/** Telefone BR: normalização para armazenar e formatação para exibir. */

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Aceita formatos comuns e devolve só dígitos (10–11) ou null se inválido. */
export function normalizePhone(value: string): string | null {
  const digits = onlyDigits(value);
  if (digits.length < 10 || digits.length > 11) return null;
  return digits;
}

export function formatPhone(value: string): string {
  const digits = onlyDigits(value);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return value;
}
