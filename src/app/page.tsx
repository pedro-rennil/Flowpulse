import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  EyeOff,
  Fingerprint,
  LayoutGrid,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Users2,
  XCircle,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const pains = [
  {
    title: "Agenda em caderno ou planilha",
    description:
      "Ninguém sabe ao certo quem vem a cada hora e o que está pendente de confirmação.",
    icon: Clock3,
  },
  {
    title: "Clientes somem sem aviso",
    description:
      "Sem status claro de confirmação, o no-show vira prejuízo silencioso no fim do mês.",
    icon: EyeOff,
  },
  {
    title: "Informação espalhada",
    description:
      "Recado no grupo, bilhete na bancada e mensagem no WhatsApp: ninguém tem a visão inteira.",
    icon: Search,
  },
] as const;

const features = [
  {
    title: "Visão do dia",
    description: "Indicadores do dia, pendências e próximos agendamentos em um olhar.",
    icon: LayoutGrid,
  },
  {
    title: "Agenda com filtros",
    description: "Busca por cliente, filtro por status e data — tudo na URL, compartilhável.",
    icon: CalendarCheck2,
  },
  {
    title: "Clientes organizados",
    description: "Cadastro rápido, busca por nome ou telefone e contexto de atendimento.",
    icon: Users2,
  },
  {
    title: "Estados honestos",
    description: "Carregando, vazio e erro tratados de forma explícita — nunca tela em branco.",
    icon: Sparkles,
  },
  {
    title: "Rápido por padrão",
    description: "Server Components, dados no servidor e interação mínima no cliente.",
    icon: Zap,
  },
  {
    title: "Papéis e permissões",
    description: "Admin, operador e visualizador com autorização verificada no servidor.",
    icon: ShieldCheck,
  },
] as const;

const securityItems = [
  {
    title: "Sessão assinada em cookie httpOnly",
    description: "JWT (HS256) com expiração, issuer e audience validados — inacessível ao JavaScript.",
    icon: Lock,
  },
  {
    title: "Autorização no servidor",
    description: "Toda ação revalida sessão e permissão; a UI só reflete o que o servidor permite.",
    icon: Fingerprint,
  },
  {
    title: "Validação em runtime",
    description: "Schemas Zod compartilhados entre formulário e servidor, com limites e tipos rígidos.",
    icon: ShieldCheck,
  },
  {
    title: "CSP com nonce e headers de segurança",
    description: "X-Frame-Options, nosniff, Referrer-Policy e HSTS aplicados por request.",
    icon: XCircle,
  },
] as const;

const stack = [
  "Next.js App Router",
  "React",
  "TypeScript strict",
  "Tailwind CSS v4",
  "Zod",
  "jose",
] as const;

/**
 * Landing estática (sem leitura de sessão → prerender instantâneo).
 * Usuário autenticado que acessa /login é redirecionado pelo próprio login,
 * então todos os CTAs apontam para /login com segurança.
 */
export default function LandingPage(): React.ReactElement {
  return (
    <div className="min-h-screen bg-surface text-fg">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-md bg-brand-700 text-white">
              <Zap aria-hidden="true" className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight">{siteConfig.name}</span>
          </div>
          <nav aria-label="Seções" className="hidden items-center gap-6 md:flex">
            <a href="#problema" className="text-sm text-fg-muted transition-colors hover:text-fg">
              Problema
            </a>
            <a href="#recursos" className="text-sm text-fg-muted transition-colors hover:text-fg">
              Recursos
            </a>
            <a href="#seguranca" className="text-sm text-fg-muted transition-colors hover:text-fg">
              Segurança
            </a>
          </nav>
          <Link href="/login">
            <Button size="sm">
              Entrar na demo
              <ArrowRight aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="space-y-5">
              <Badge variant="brand">Para barbearias, salões e clínicas pequenas</Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                A operação do seu dia, com{" "}
                <span className="text-brand-700 dark:text-brand-400">clareza</span> e sem
                planilha solta.
              </h1>
              <p className="max-w-xl text-base text-fg-muted sm:text-lg">
                {siteConfig.description}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/login">
                  <Button size="lg">
                    Entrar na demo
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </Link>
                <a href="#recursos">
                  <Button variant="secondary" size="lg">
                    Ver o que tem dentro
                  </Button>
                </a>
              </div>
              <p className="text-xs text-fg-subtle">
                Demo com dados simulados — nenhum dado real é armazenado.
              </p>
            </div>

            {/* Prévia do painel (decorativa, sem interação) */}
            <div
              aria-hidden="true"
              className="rounded-card border border-border bg-raised p-4 shadow-popover sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Agenda de hoje</p>
                  <p className="text-xs text-fg-muted">Terça, 24 de novembro</p>
                </div>
                <Badge variant="warning">2 pendentes</Badge>
              </div>
              <div className="space-y-2.5">
                {[
                  { time: "09:00", name: "Camila Souza", service: "Corte + barba", status: "Confirmado" },
                  { time: "10:30", name: "Rafael Lima", service: "Corte", status: "Confirmado" },
                  { time: "11:15", name: "Bruno Alves", service: "Barba", status: "Pendente" },
                  { time: "14:00", name: "Marina Dias", service: "Escova", status: "Pendente" },
                  { time: "15:30", name: "Diego Ramos", service: "Corte", status: "Confirmado" },
                ].map((item) => (
                  <div
                    key={item.time}
                    className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5"
                  >
                    <span className="w-12 text-xs font-semibold text-fg-muted">{item.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.name}</span>
                      <span className="block truncate text-xs text-fg-muted">{item.service}</span>
                    </span>
                    <Badge variant={item.status === "Pendente" ? "warning" : "success"}>
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Problema */}
        <section id="problema" className="border-y border-border bg-sunken py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                O problema
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Pequenos negócios perdem clientes por falta de visibilidade
              </h2>
              <p className="text-sm text-fg-muted sm:text-base">
                Não é falta de agendamento — é falta de uma fonte única da verdade para o dia a
                dia da equipe.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {pains.map((pain) => (
                <div key={pain.title} className="rounded-card border border-border bg-raised p-5">
                  <span className="mb-3 flex size-9 items-center justify-center rounded-md bg-muted text-fg-muted">
                    <pain.icon aria-hidden="true" className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold">{pain.title}</h3>
                  <p className="mt-1.5 text-sm text-fg-muted">{pain.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                O que está dentro
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Do dado bruto à decisão em segundos
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-card border border-border bg-raised p-5 transition-colors hover:border-brand-300 dark:hover:border-brand-800"
                >
                  <span className="mb-3 flex size-9 items-center justify-center rounded-md bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                    <feature.icon aria-hidden="true" className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-fg-muted">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Segurança */}
        <section id="seguranca" className="border-y border-border bg-sunken py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Segurança
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Controles aplicados de verdade, não como enfeite
              </h2>
              <p className="text-sm text-fg-muted sm:text-base">
                Decisões de segurança desenhadas junto com a arquitetura — e documentadas em{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">DECISOES.md</code>.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {securityItems.map((item) => (
                <div key={item.title} className="flex gap-4 rounded-card border border-border bg-raised p-5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-700 text-white">
                    <item.icon aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-fg-muted">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="rounded-card border border-brand-800 bg-brand-900 px-6 py-10 text-center sm:px-10">
              <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Entre na demo e opere o painel com três papéis diferentes
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-brand-100">
                Use as contas de administrador, operador ou visualizador e veja a autorização
                acontecendo no servidor.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/login">
                  <Button size="lg" className="bg-white text-brand-900 hover:bg-brand-50">
                    Entrar na demo
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="border-brand-600 bg-transparent text-white hover:bg-brand-800"
                  >
                    Ver telas de login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="text-sm font-semibold">{siteConfig.name}</p>
            <p className="text-xs text-fg-muted">{siteConfig.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {stack.map((tech) => (
              <Badge key={tech} variant="neutral">
                {tech}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-fg-subtle">© 2026 — demo de portfólio</p>
        </div>
      </footer>
    </div>
  );
}
