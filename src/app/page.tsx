import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock3,
  EyeOff,
  LayoutGrid,
  Search,
  ShieldCheck,
  Sparkles,
  Users2,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PulseMark } from "@/components/brand/pulse-mark";
import { siteConfig } from "@/config/site";
import { EXPEDIENTE } from "@/types/domain";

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
  },
  {
    title: "Autorização no servidor",
    description: "Toda a ação revalida sessão e permissão; a UI só reflete o que o servidor permite.",
  },
  {
    title: "Validação em runtime",
    description: "Schemas Zod compartilhados entre formulário e servidor, com limites e tipos rígidos.",
  },
  {
    title: "CSP com nonce e headers de segurança",
    description: "X-Frame-Options, nosniff, Referrer-Policy e HSTS aplicados por request.",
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

/* --- Prévia da agenda do dia (o "pulse" da marca) --- */

const OPEN_MIN = toMinutes(EXPEDIENTE.inicio);
const CLOSE_MIN = toMinutes(EXPEDIENTE.fim);
const SPAN_MIN = CLOSE_MIN - OPEN_MIN;

interface DaySlot {
  readonly start: string;
  readonly dur: number;
  readonly name: string;
  readonly servico: string;
  readonly status: "concluido" | "confirmado" | "pendente";
}

const daySlots: readonly DaySlot[] = [
  { start: "08:15", dur: 45, name: "Paulo Mendes", servico: "Corte", status: "concluido" },
  { start: "09:00", dur: 60, name: "Camila Souza", servico: "Corte + barba", status: "confirmado" },
  { start: "10:30", dur: 45, name: "Rafael Lima", servico: "Corte", status: "confirmado" },
  { start: "11:15", dur: 30, name: "Bruno Alves", servico: "Barba", status: "pendente" },
  { start: "12:00", dur: 50, name: "Ana Ribeiro", servico: "Tratamento capilar", status: "confirmado" },
  { start: "14:00", dur: 40, name: "Marina Dias", servico: "Escova", status: "pendente" },
  { start: "15:30", dur: 45, name: "Diego Ramos", servico: "Corte", status: "confirmado" },
  { start: "16:30", dur: 60, name: "Lucas Ferreira", servico: "Corte + barba", status: "confirmado" },
  { start: "18:00", dur: 45, name: "João Pedro", servico: "Corte", status: "confirmado" },
];

const STATUS_LABEL: Record<DaySlot["status"], string> = {
  concluido: "concluído",
  confirmado: "confirmado",
  pendente: "pendente",
};

const BAR_STATUS_CLASS: Record<DaySlot["status"], string> = {
  concluido: "border border-border bg-muted",
  confirmado: "bg-brand-700",
  pendente:
    "border border-dashed border-amber-500 bg-amber-100 dark:border-amber-600 dark:bg-amber-950",
};

function toMinutes(hhmm: string): number {
  const hours = Number(hhmm.slice(0, 2));
  const minutes = Number(hhmm.slice(3, 5));
  return hours * 60 + minutes;
}

function positionPct(min: number): number {
  return ((min - OPEN_MIN) / SPAN_MIN) * 100;
}

/** Réguas de hora (hairlines) + rótulos pares — escala linear do expediente. */
const HOUR_TICKS = Array.from(
  { length: CLOSE_MIN / 60 - OPEN_MIN / 60 + 1 },
  (_, index) => OPEN_MIN / 60 + index,
);
const HOUR_LABELS = HOUR_TICKS.filter((hour) => hour % 2 === 0 && hour < CLOSE_MIN / 60);

const LEGEND = [
  { label: "Concluído", className: "border border-border bg-muted" },
  { label: "Confirmado", className: "bg-brand-700" },
  {
    label: "Pendente",
    className: "border border-amber-500 bg-amber-100 dark:border-amber-600 dark:bg-amber-950",
  },
] as const;

/**
 * Folha do dia em faixa horizontal: cada agendamento é uma barra posicionada
 * no tempo real do expediente. Decorativa no HTML (sem semântica de lista);
 * o hover revela cliente e status.
 */
function DayPulse(): React.ReactElement {
  const pendentes = daySlots.filter((slot) => slot.status === "pendente").length;
  const concluidos = daySlots.filter((slot) => slot.status === "concluido").length;

  return (
    <figure className="overflow-hidden rounded-card border border-border bg-raised shadow-card">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <div>
          <p className="text-sm font-semibold">Terça, 24 de novembro</p>
          <p className="text-xs text-fg-muted">
            Barbearia Centro · {EXPEDIENTE.inicio} às {EXPEDIENTE.fim}
          </p>
        </div>
        <p className="font-mono text-xs text-fg-muted">
          {daySlots.length} horários · {pendentes} a confirmar · {concluidos} concluído
        </p>
      </figcaption>

      <div className="px-5 pt-7 pb-6">
        <div className="relative h-10" aria-hidden="true">
          {HOUR_TICKS.map((hour) => (
            <span
              key={hour}
              style={{ left: `${positionPct(hour * 60)}%` }}
              className="absolute -top-7 -bottom-6 w-px bg-border"
            />
          ))}

          {daySlots.map((slot, index) => {
            const left = positionPct(toMinutes(slot.start));
            const width = (slot.dur / SPAN_MIN) * 100;
            const tooltipAlign =
              left < 15
                ? "left-0"
                : left + width > 85
                  ? "right-0"
                  : "left-1/2 -translate-x-1/2";

            return (
              <div
                key={`${slot.start}-${slot.name}`}
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  animationDelay: `${index * 70}ms`,
                }}
                className={`group absolute top-0 h-10 animate-rise rounded-[4px] transition hover:z-20 hover:ring-2 hover:ring-fg/25 ${BAR_STATUS_CLASS[slot.status]}`}
              >
                <span
                  className={`pointer-events-none absolute top-full mt-1.5 hidden whitespace-nowrap rounded border border-border bg-raised px-2 py-1 text-[11px] shadow-popover group-hover:block ${tooltipAlign}`}
                >
                  <span className="font-mono text-fg-muted">{slot.start}</span>{" "}
                  <span className="font-medium text-fg">{slot.name}</span>
                  <span className="text-fg-muted"> · {STATUS_LABEL[slot.status]}</span>
                </span>
              </div>
            );
          })}

          {HOUR_LABELS.map((hour) => (
            <span
              key={hour}
              style={{ left: `${positionPct(hour * 60)}%` }}
              className={`absolute top-full mt-1.5 bg-raised px-1 font-mono text-[10px] text-fg-subtle ${
                hour === HOUR_LABELS[0] ? "left-0" : "-translate-x-1/2"
              }`}
            >
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-2.5">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {LEGEND.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${item.className}`} />
              <span className="text-[11px] text-fg-muted">{item.label}</span>
            </li>
          ))}
        </ul>
        <p className="font-mono text-[11px] text-fg-subtle">
          {EXPEDIENTE.inicio} — {EXPEDIENTE.fim}
        </p>
      </div>
    </figure>
  );
}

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
          <Link href="/" className="flex items-center gap-2.5">
            <PulseMark />
            <span className="text-sm font-semibold tracking-tight">{siteConfig.name}</span>
          </Link>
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
        {/* Hero: headline + a folha do dia (assinatura visual do produto) */}
        <section className="mx-auto w-full max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20">
          <div className="max-w-3xl space-y-5">
            <Badge variant="brand">Para barbearias, salões e clínicas pequenas</Badge>
            <h1 className="text-display text-balance font-semibold">
              O dia inteiro da sua equipe em uma tela, sem planilha solta.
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

          <div className="mt-10">
            <DayPulse />
          </div>
        </section>

        {/* Problema: enunciado à esquerda, dores em linhas pautadas à direita */}
        <section id="problema" className="border-y border-border bg-sunken py-16 sm:py-20">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div className="space-y-3">
              <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Pequenos negócios perdem clientes por falta de visibilidade
              </h2>
              <p className="text-sm text-fg-muted sm:text-base">
                Não é falta de agendamento — é falta de uma fonte única da verdade para o dia a
                dia da equipe.
              </p>
            </div>
            <ul className="border-t border-border">
              {pains.map((pain) => (
                <li key={pain.title} className="flex gap-4 border-b border-border py-5">
                  <pain.icon
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-brand-700 dark:text-brand-400"
                  />
                  <div>
                    <h3 className="text-sm font-semibold">{pain.title}</h3>
                    <p className="mt-1 text-sm text-fg-muted">{pain.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Recursos: folha de especificação — linhas de 1px, sem grade de cards */}
        <section id="recursos" className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Do dado bruto à decisão em segundos
              </h2>
              <p className="text-sm text-fg-muted sm:text-base">
                Tudo o que a operação precisa para rodar o dia — sem virar planilha paralela.
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="bg-raised p-5 transition-colors hover:bg-sunken sm:p-6">
                  <feature.icon
                    aria-hidden="true"
                    className="size-5 text-brand-700 dark:text-brand-400"
                  />
                  <h3 className="mt-3 text-sm font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Segurança: checklist — sem cards repetidos */}
        <section id="seguranca" className="border-y border-border bg-sunken py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Controles aplicados de verdade, não como enfeite
              </h2>
              <p className="text-sm text-fg-muted sm:text-base">
                Decisões de segurança desenhadas junto com a arquitetura — e documentadas em{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">DECISOES.md</code>.
              </p>
            </div>
            <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
              {securityItems.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-brand-700 dark:text-brand-400"
                  />
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-sm text-fg-muted">{item.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA final: faixa de marca de ponta a ponta (sem card flutuante) */}
        <section className="bg-brand-900">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Entre na demo e opere o painel com três papéis diferentes
              </h2>
              <p className="text-sm text-brand-100">
                Use as contas de administrador, operador ou visualizador e veja a autorização
                acontecendo no servidor.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link href="/login">
                <Button size="lg" className="bg-white text-brand-900 hover:bg-brand-100">
                  Entrar na demo
                  <ArrowRight aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-brand-400 bg-transparent text-white hover:bg-brand-800"
                >
                  Ver telas de login
                </Button>
              </Link>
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
