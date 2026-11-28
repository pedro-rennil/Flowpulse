# Changelog

Todas as mudanças relevantes do FlowPulse.

Formato basado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e
[Conventional Commits](https://www.conventionalcommits.org/pt-br/). Cada
entrada referencia o hash do commit correspondente — o histórico fica legível
sem depender do `git log` e serve de mapa do boilerplate.

## [Não publicado]

### Adicionado

| Hash | Commit | Entrega |
|---|---|---|
| `d77baaa` | `feat(ui)` | Redesign visual: Archivo + Geist Mono, neutros com cast verde, "pulse do dia" na landing e marca própria em SVG |
| `e37b09d` | `feat(auth)` | Rate limit por conta (sem confiar em `x-forwarded-for`) com capacidade máxima de buckets |
| `53488d4` | `feat(auth)` | Adapter mock de autenticação bloqueado em produção e contas demo ocultas do login |
| `6fdf038` | `feat(agenda)` | Expediente `EXPEDIENTE` (08:00–19:00, fechamento inclusivo) validado no schema — horários fora da janela são rejeitados |
| `d863281` | `feat(ui)` | Landing e Configurações leem o expediente da constante única (acaba a contradição 08:00 × 09:00) |

### Corrigido

| Hash | Commit | Entrega |
|---|---|---|
| `b02c3b0` | `fix(clientes)` | Busca por nome não filtrava nada: `includes("")` no ramo de telefone devolvia a lista inteira |

### Testado

| Hash | Commit | Entrega |
|---|---|---|
| `d58bf2a` · `7bff29e` | `test(agenda)` · `test(clientes)` | Fixture adversária, totais exatos, conflito na edição de agendamento e duplicidade de telefone na edição |
| `5528c90` · `1f52b64` | `test(repos)` · `test(agenda)` | Paginação com clamp/página além do total, duplicidade por tenant e regra de horário passado na action |
| `2d6707c` · `6c5cab9` | `test(auth)` · `test(core)` | JWT (issuer/audience/exp), guards `requirePermission`, rate limit por conta no login e guardas de rota + headers do proxy |
| `a2c09ca` | `docs` | Suíte a 143 testes em 21 arquivos, cobertura ~54% |

## [0.1.0] — 2026-11-24

Primeira versão completa do painel: do scaffold ao CRUD com autenticação,
RBAC, segurança e suíte de testes.

### Adicionado

| Hash | Commit | Entrega |
|---|---|---|
| `374c832` | `chore(config)` | TypeScript strict, Next 16 (Cache Components), `.env.example` versionado |
| `23f2583` | `feat(core)` | `Result<T>`, `AppError`, env validado, logger, rate limit, anti open redirect |
| `d5cbbcf` | `feat(auth)` | Sessão JWT (cookie httpOnly), scrypt, RBAC por permissão, guards de servidor |
| `9bcdaff` | `feat(ui)` | Design system: tokens, dark mode anti-FOUC, primitivas UI, feedback e layout |
| `bb004ea` | `feat(app)` | Shell raiz, landing 100% estática, `error`/`global-error`/`not-found` |
| `d18f084` | `feat(security)` | `proxy.ts`: guardas de rota, headers de segurança e CSP com nonce |
| `abf77d0` | `feat(auth)` | Login: schema Zod, rate limit, feedback genérico, rotas `(auth)` |
| `d469505` | `feat(data)` | Domínio puro, portas (ISP), adapters mock, seed determinístico, registry (DIP) |
| `309b216` | `feat(agenda)` | Agenda CRUD, filtros e busca na URL, regras de conflito e horário passado |
| `baeff85` | `feat(clientes)` | Busca de clientes e drawer de cadastro/edição |
| `7db37b4` | `feat(dashboard)` | Visão geral do dia, configurações (admin), shell autenticado com Suspense |
| `6ecd8cd` | `docs` | `DECISOES.md` (decisões e trade-offs) e `README.md` (guia de reuso) |
| `485849d` | `test` | Suíte Vitest + Testing Library (102 testes em 15 arquivos) |

### Corrigido

| Hash | Commit | Correção |
|---|---|---|
| `6efcfbd` | `fix(data)` | Datas de calendário agora são validadas de verdade (`2026-02-30` era aceito) |
| `6efcfbd` | `fix(data)` | Repositório de clientes normaliza telefone (duplicidade por formato escapava) |
| `6efcfbd` | `fix(data)` | Filtro `?date=` da agenda rejeita datas inexistentes |

### Corrigido durante a validação (sem commit isolado)

- `useSearchParams` fora de `Suspense` fazia bailout e os filtros só
  apareciam após a hidratação (corrigido em `309b216`).
- Ícones do menu (funções) cruzavam a fronteira RSC e quebravam o render
  (corrigido em `9bcdaff` / `7db37b4`).
- `setState` dentro de efeito no tema, nos filtros e no modal (corrigido em
  `9bcdaff` e `309b216`).

[Não publicado]: https://example.com/flowpulse/compare/v0.1.0...HEAD
[0.1.0]: https://example.com/flowpulse/releases/tag/v0.1.0
