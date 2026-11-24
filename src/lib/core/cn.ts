import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina classes condicionais removendo conflitos de utilitários Tailwind.
 * Único ponto de composição de className no projeto.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
