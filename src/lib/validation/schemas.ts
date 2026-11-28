import { z } from "zod";
import { isValidDateKey } from "@/lib/format/date";
import { normalizePhone } from "@/lib/format/phone";

/** Primitivos Zod compartilhados entre formulários (cliente) e ações (servidor). */

export const DATE_KEY_ERROR = "Use o formato AAAA-MM-DD.";
export const TIME_ERROR = "Use o formato HH:MM.";

export const HORARIO_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const dateKeySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, DATE_KEY_ERROR)
  .refine(isValidDateKey, "Data inválida.");

export const timeSchema = z.string().trim().regex(HORARIO_PATTERN, TIME_ERROR);

export const telefoneSchema = z
  .string()
  .trim()
  .max(20, "Telefone muito longo.")
  .refine(
    (value) => normalizePhone(value) !== null,
    "Telefone inválido — informe DDD + número (10 ou 11 dígitos).",
  )
  .transform((value) => normalizePhone(value) ?? "");

/** Texto curto aparado: trim + limite de tamanho (evita input gigante). */
export function texto(min: number, max: number) {
  return z
    .string()
    .trim()
    .min(min, `Informe pelo menos ${min} caractere${min > 1 ? "s" : ""}.`)
    .max(max, `Use no máximo ${max} caracteres.`);
}

export const emailSchema = z
  .string()
  .trim()
  .max(160, "E-mail muito longo.")
  .refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "E-mail inválido.",
  );
