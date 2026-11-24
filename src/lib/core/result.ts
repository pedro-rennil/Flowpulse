import { AppError, toAppError } from "@/lib/core/errors";

/**
 * Result<T> elimina fluxos de exceção implícita entre camadas:
 * repositórios, ações e handlers sempre devolvem um resultado discriminado.
 */
export type Result<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: AppError };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err<T = never>(error: AppError): Result<T> {
  return { ok: false, error };
}

/** Envolve uma operação que pode lançar em um Result seguro. */
export async function fromThrowable<T>(operation: () => Promise<T>): Promise<Result<T>> {
  try {
    return ok(await operation());
  } catch (error) {
    return err(toAppError(error));
  }
}

/** Mapeia o valor de sucesso preservando o tipo de erro. */
export function mapOk<T, U>(result: Result<T>, map: (value: T) => U): Result<U> {
  if (!result.ok) return result;
  return ok(map(result.data));
}
