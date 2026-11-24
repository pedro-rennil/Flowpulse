/**
 * Erros de aplicação com código estável e mensagem segura para o cliente.
 * Detalhes internos (stack, causa) ficam apenas no log do servidor.
 */
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

/** Mensagens padrão exibidas ao usuário. Nunca vazam detalhes internos. */
const PUBLIC_MESSAGE_BY_CODE: Record<ErrorCode, string> = {
  VALIDATION_ERROR: "Alguns dados enviados são inválidos. Revise os campos e tente novamente.",
  UNAUTHORIZED: "Sua sessão expirou. Entre novamente para continuar.",
  FORBIDDEN: "Você não tem permissão para esta ação.",
  NOT_FOUND: "Não encontramos o que você procura.",
  CONFLICT: "Não foi possível concluir: o dado já existe ou entra em conflito.",
  RATE_LIMITED: "Muitas tentativas. Aguarde um momento e tente de novo.",
  INTERNAL_ERROR: "Algo deu errado do nosso lado. Tente novamente em instantes.",
};

export interface AppErrorOptions {
  /** Mensagem técnica para o log do servidor (nunca exibida ao usuário). */
  readonly detail?: string;
  /** Sobrescreve a mensagem pública (deve ser segura para exibição). */
  readonly publicMessage?: string;
  readonly cause?: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode, options: AppErrorOptions = {}) {
    super(options.publicMessage ?? PUBLIC_MESSAGE_BY_CODE[code], {
      cause: options.cause,
    });
    this.name = "AppError";
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    if (options.detail !== undefined) {
      this.message = `${this.message} [${options.detail}]`;
    }
  }

  /** Envelope seguro retornado a clientes: código estável + mensagem pública. */
  toPublicJSON(): { code: ErrorCode; message: string } {
    return { code: this.code, message: this.publicMessage };
  }

  get publicMessage(): string {
    return PUBLIC_MESSAGE_BY_CODE[this.code];
  }

  static validation(detail?: string, cause?: unknown): AppError {
    return new AppError("VALIDATION_ERROR", { detail, cause });
  }

  static unauthorized(detail?: string): AppError {
    return new AppError("UNAUTHORIZED", { detail });
  }

  static forbidden(detail?: string): AppError {
    return new AppError("FORBIDDEN", { detail });
  }

  static notFound(detail?: string): AppError {
    return new AppError("NOT_FOUND", { detail });
  }

  static conflict(detail?: string): AppError {
    return new AppError("CONFLICT", { detail });
  }

  static rateLimited(detail?: string): AppError {
    return new AppError("RATE_LIMITED", { detail });
  }

  static internal(cause?: unknown, detail?: string): AppError {
    return new AppError("INTERNAL_ERROR", { cause, detail });
  }
}

/** Converte qualquer throw em AppError sem vazar detalhes internos. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  return AppError.internal(error);
}
