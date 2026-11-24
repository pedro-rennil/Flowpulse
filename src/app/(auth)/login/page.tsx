import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readSession } from "@/auth/session";
import { LoginForm } from "@/features/auth/login-form";
import { safeInternalPath } from "@/lib/core/safe-redirect";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoginPage({ searchParams }: PageProps<"/login">): React.ReactElement {
  return (
    // A leitura de sessão/searchParams é request-bound → atrás de Suspense.
    <Suspense fallback={<LoginFallback />}>
      <LoginFlow searchParams={searchParams} />
    </Suspense>
  );
}

interface LoginFlowProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function LoginFlow({ searchParams }: LoginFlowProps): Promise<React.ReactElement> {
  const session = await readSession();
  // US-01/AC4: autenticado não vê o login de novo.
  if (session) redirect("/dashboard");

  const params = await searchParams;
  const next = safeInternalPath(params.next);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-fg">Entre no painel</h1>
        <p className="text-sm text-fg-muted">
          Use uma das contas da demo ou suas credenciais.
        </p>
      </div>

      <LoginForm next={next} />

      <Link
        href="/"
        className="block text-center text-sm text-fg-muted underline-offset-4 transition-colors hover:text-fg hover:underline"
      >
        ← Voltar para o site
      </Link>
    </div>
  );
}

function LoginFallback(): React.ReactElement {
  return (
    <div className="space-y-4" role="status" aria-label="Carregando login">
      <div className="space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
