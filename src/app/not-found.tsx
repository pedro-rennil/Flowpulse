import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <p className="text-display font-semibold tracking-tight text-brand-700 dark:text-brand-400">404</p>
      <div className="space-y-1.5">
        <h1 className="text-lg font-semibold text-fg">Página não encontrada</h1>
        <p className="max-w-md text-sm text-fg-muted">
          O endereço que você acessou não existe ou foi movido.
        </p>
      </div>
      <Link href="/">
        <Button variant="secondary">Voltar ao início</Button>
      </Link>
    </main>
  );
}
