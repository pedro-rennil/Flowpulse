/** Datas — sempre tratadas como chave local YYYY-MM-DD (sem fuso surpresa). */

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value: string): boolean {
  return DATE_KEY_PATTERN.test(value);
}

/** Converte Date → chave local YYYY-MM-DD (usada no seed e em filtros). */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Data existe no calendário?
 * O Date do JS rola "2026-02-30" para 02/03 — por isso comparamos a chave
 * original com a data devolvida, em vez de confiar só no parse.
 */
export function isValidDateKey(dateKey: string): boolean {
  if (!isDateKey(dateKey)) return false;
  const parsed = parseDateKey(dateKey);
  return parsed !== null && toDateKey(parsed) === dateKey;
}

/**
 * Interpreta a chave como data local (meio-dia evita o deslocamento de fuso
 * que transformaria "2026-11-24" em 23/11 em UTC-).
 */
export function parseDateKey(dateKey: string): Date | null {
  if (!isDateKey(dateKey)) return null;
  const date = new Date(`${dateKey}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addDays(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function formatDateLong(dateKey: string): string {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateShort(dateKey: string): string {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(date);
}

export function formatWeekday(dateKey: string): string {
  const date = parseDateKey(dateKey);
  if (!date) return dateKey;
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(date);
}

/**
 * Regra de negócio: horário já passou? (data futura nunca está no passado)
 * `now` é injetável para teste.
 */
export function isPastSlot(dateKey: string, time: string, now: Date = new Date()): boolean {
  const todayKey = toDateKey(now);
  if (dateKey > todayKey) return false;
  if (dateKey < todayKey) return true;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const [hours, minutes] = time.split(":").map(Number);
  if (hours === undefined || minutes === undefined) return true;
  return hours * 60 + minutes <= nowMinutes;
}
