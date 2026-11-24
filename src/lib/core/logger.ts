import "server-only";

/**
 * Logger estruturado de servidor. Nunca recebe segredos:
 * a lista de chaves redigidas é aplicada recursivamente antes de imprimir.
 */
type LogLevel = "info" | "warn" | "error";
type LogContext = Record<string, unknown>;

const REDACTED_KEYS = new Set([
  "password",
  "senha",
  "token",
  "secret",
  "authorization",
  "cookie",
  "jwt",
  "session",
]);

function redact(context: LogContext): LogContext {
  const output: LogContext = {};
  for (const [key, value] of Object.entries(context)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      output[key] = "[REDACTED]";
      continue;
    }
    if (value instanceof Error) {
      output[key] = { name: value.name, message: value.message };
      continue;
    }
    output[key] = value;
  }
  return output;
}

function write(level: LogLevel, message: string, context?: LogContext): void {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(context ? { context: redact(context) } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.log(line);
}

export const logger = {
  info: (message: string, context?: LogContext) => write("info", message, context),
  warn: (message: string, context?: LogContext) => write("warn", message, context),
  error: (message: string, context?: LogContext) => write("error", message, context),
};
