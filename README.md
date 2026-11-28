# FlowPulse

Painel operacional e de agendamento para pequenos negócios — barbearias,
salões e clínicas. Feito para ser **portfólio e boilerplate**: um projeto
completo, com decisões documentadas (`DECISOES.md`) e um caminho claro para
trocar o domínio ou plugá-lo num backend real.

**Stack:** Next.js 16 (App Router + Cache Components) · React 19 · TypeScript
strict · Tailwind CSS v4 · Zod · jose (JWT) · Server Actions · Vitest 5 +
Testing Library.

---

## O problema

Negócios pequenos gerenciam agenda por WhatsApp, caderno ou planilha: horários
se repetem, ninguém sabe o que foi confirmado, o status se perde e a busca por
cliente é manual. O FlowPulse resolve isso com:

- **Visão geral do dia** — agendamentos, pendências, concluídos e faturamento;
- **Agenda** — navegação por dia, filtros (data/status/busca) que ficam na URL,
  criação/edição com validação e conflito de horário, cancelamento com
  confirmação;
- **Clientes** — busca tolerante a acentos/caixa, cadastro e edição em drawer;
- **Controles** — tema claro/escuro sem flash, estados de vazio/erro/carregando
  em toda tela, acessibilidade (foco, `aria-*`, `prefers-reduced-motion`).

## Demonstração

```bash
cp .env.example .env.local   # JWT_SECRET já é válido para dev
npm install
npm run dev
```

Abra <http://localhost:3000>. Contas da demo (botão no login preenche
automaticamente):

| Papel | E-mail | Senha | Acesso |
|---|---|---|---|
| Administrador | `admin@flowpulse.dev` | `admin12345` | tudo + configurações |
| Operador | `operador@flowpulse.dev` | `operador123` | agenda e clientes (escrita) |
| Visualizador | `viewer@flowpulse.dev` | `visualiza123` | somente leitura |

> Credenciais demo apenas para desenvolvimento local. O adapter de autenticação mock é
> bloqueado em produção; configure um `AuthRepository` real antes de publicar.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (Turbopack) |
| `npm run build` | build de produção |
| `npm run start` | serve o build de produção |
| `npm run lint` | ESLint (Next 16 não tem mais `next lint`) |
| `npm test` | suíte Vitest (execução única) |
| `npm run test:watch` | suíte em modo watch |
| `npm run test:coverage` | suíte + relatório de cobertura (v8) |

---

## Testes

143 testes automatizados (Vitest 5 + Testing Library), cobrindo as quatro
frentes que sustentam o boilerplate:

| Frente | O que é verificado |
|---|---|
| **Regras puras** | `Result`/`AppError`, rate limit, open redirect, leitura de query params, datas (inclusive calendário), telefone, moeda, busca sem acento, schemas Zod (inclusive expediente) |
| **Domínio** | RBAC (matriz por papel), hash/verify de senha com scrypt, repositórios mock: filtros, paginação, conflito de horário, escopo por unidade (anti-IDOR) e cancelamento |
| **Servidor** | JWT (assinatura, issuer/audience, expiração, payload), guards `requirePermission`, rate limit por conta no login, regra de horário passado na action e `proxy` (guardas de rota + headers de segurança) |
| **Interface** | Modal acessível (role/aria-modal, Escape, foco preso), badges de status, estados vazios, debounce da busca |

```bash
npm test              # 143 testes, ~8s
npm run test:coverage # relatório textual + lcov
```

**Fronteiras conhecidas:** async Server Components (páginas) dependem do
runtime do Next e não são suportados pelo Vitest — ver guia oficial do Next.
Server Actions, guards e o `proxy` são testados por unidade com mocks dos
vizinhos (injeção via `registry`/`vi.mock`); o fluxo completo no navegador é
coberto por E2E (Playwright) e pela validação manual de produção. Detalhes e
raciocínio em `DECISOES.md` §13.

---

## Arquitetura

```
src/
├─ app/                 rotas (App Router)
│  ├─ page.tsx          landing — 100% estática, sem leitura de sessão
│  ├─ (auth)/           login
│  ├─ (app)/            shell autenticado (sessão atrás de <Suspense>)
│  └─ proxy.ts          borda: guards de rota + headers + CSP com nonce
├─ auth/                sessão JWT, scrypt, RBAC (can()), guards
├─ features/            por domínio: schema Zod, Server Action, componentes
├─ services/
│  ├─ ports/            interfaces (AgendamentoRepository, AuthRepository…)
│  ├─ mock/             adaptadores em memória + seed determinístico
│  └─ registry.ts       ponto único de escolha das implementações
├─ types/domain.ts      domínio puro — sem React, sem I/O
├─ lib/                 core (Result, AppError, env, logger), format, hooks
├─ components/          design system (ui/, layout/, feedback/, theme/, brand/)
└─ config/              site + navegação (itens filtrados por permissão)
```

**Fluxo de uma mutação:** formulário (cliente, Zod p/ UX) → Server Action
(guarda de permissão + Zod autoritativo + rate limit quando aplicável) →
repositório (escopo por unidade, regras de negócio) → `Result<T>` →
`redirect`/`revalidate` ou estado de erro com mensagem segura.

**Camadas de segurança:** `proxy.ts` (guarda grossa + headers) →
`requireSession`/`requirePermission` (guarda fina perto dos dados) → escopo de
unidade em toda query (anti-IDOR) → erros públicos sem stack.

Detalhes de cada escolha e seus trade-offs: **[DECISOES.md](./DECISOES.md)**.

---

## Reuso como boilerplate

### Trocar o domínio (ex.: delivery, clínica veterinária)

1. **`src/types/domain.ts`** — reescreva as entidades e o catálogo;
2. **`src/services/ports/*.ts`** — ajuste as interfaces (leituras/escritas);
3. **`src/services/mock/`** — novo seed e adaptadores (mesmas assinaturas);
4. **`src/features/<nova-feature>/`** — schema Zod, actions, componentes;
5. **`src/app/(app)/<rota>/`** — páginas que usam `requirePermission`;
6. **`src/auth/rbac.ts`** + **`src/config/nav.ts`** — permissões e menu.

O resto (design system, sessão, guards, proxy, Result, env, logger) não muda.

### Plugar um backend real

1. Crie `src/services/http/agendamento.repository.ts` implementando a **mesma
   porta** (`AgendamentoRepository`) com `fetch` + Zod na resposta;
2. Troque o retorno em `src/services/registry.ts`;
3. Mantenha `server-only`, `Result` e o `RepositoryContext` — as páginas não
   mudam.

Para persistir sessão em vez de JWT stateless, implemente `AuthRepository`
com session id no mesmo cookie — `auth/session.ts` é o único ponto a tocar.

### Antes de publicar

- Gere um `JWT_SECRET` novo (comando no `.env.example`);
- Substitua o adapter de autenticação mock por um `AuthRepository` real; o mock falha fechado em produção;
- Revise a CSP da landing (§6.2 do `DECISOES.md`);
- Suba `MOCK_CONFIG.failureRate`/`latencyMs` para demonstrar estados de erro;
- `npm run build && npm run start` — verifique os headers de segurança.

---

## Segurança (resumo)

- Sessão JWT httpOnly + SameSite + issuer/audience validados; senhas scrypt;
- RBAC em 3 papéis, verificado no servidor em toda página/ação;
- Zod no cliente e no servidor; `safeInternalPath` contra open redirect;
- Rate limit no login por conta (sem confiar em `x-forwarded-for`); erros públicos sem detalhe interno;
- Headers de segurança + CSP com nonce; env validado em runtime;
- Zero `any`, ESLint com 0 erros/0 avisos.

## Próximos passos

1. **E2E:** Playwright cobrindo login, RBAC e o fluxo de agenda (as Server
   Actions e o `proxy.ts` ficam fora do alcance do Vitest);
2. **Persistência:** adaptadores HTTP/ORM para as portas existentes;
3. **Gestão de serviços/preços** e unidade (o catálogo hoje é código);
4. **Revogação de sessão** (denylist ou session id) para tokens roubados;
5. **Observabilidade:** o `logger` já emite eventos estruturados — ligar a um
   coletor (OpenTelemetry/Pino).
