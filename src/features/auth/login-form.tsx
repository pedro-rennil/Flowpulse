"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginAction, type LoginState } from "@/features/auth/login-action";

const DEMO_ACCOUNTS = [
  { label: "Administrador", email: "admin@flowpulse.dev", password: "admin12345" },
  { label: "Operador", email: "operador@flowpulse.dev", password: "operador123" },
  { label: "Visualizador", email: "viewer@flowpulse.dev", password: "visualiza123" },
] as const;

export interface LoginFormProps {
  /** Destino pós-login, já sanitizado no servidor. */
  readonly next: string;
}

export function LoginForm({ next }: LoginFormProps): React.ReactElement {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fillDemo(account: (typeof DEMO_ACCOUNTS)[number]): void {
    setEmail(account.email);
    setPassword(account.password);
  }

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />

        <Field label="E-mail" error={state.fieldErrors?.email}>
          <Input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="voce@flowpulse.dev"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field label="Senha" error={state.fieldErrors?.password}>
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {state.formError ? (
          <p
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-950 dark:bg-red-950/40 dark:text-red-300"
          >
            {state.formError}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>

      {process.env.NODE_ENV !== "production" ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-fg-muted">Contas da demo</p>
          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 text-left transition-colors hover:bg-muted"
              >
                <span className="text-xs font-medium text-fg">{account.label}</span>
                <span className="truncate text-xs text-fg-muted">{account.email}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-fg-subtle">
            Clique em uma conta para preencher o formulário automaticamente.
          </p>
        </div>
      ) : null}
    </div>
  );
}
