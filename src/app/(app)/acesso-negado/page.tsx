import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AcessoNegadoPage(): React.ReactElement {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
        <ShieldAlert aria-hidden="true" className="size-6" />
      </span>
      <div className="space-y-1.5">
        <h1 className="text-xl font-semibold tracking-tight text-fg">Acesso negado</h1>
        <p className="text-sm text-fg-muted">
          Seu papel na equipe não tem permissão para esta área. Se você acredita que isso é um
          erro, fale com um administrador.
        </p>
      </div>
      <Link href="/dashboard">
        <Button variant="secondary">Voltar para a visão geral</Button>
      </Link>
    </div>
  );
}
