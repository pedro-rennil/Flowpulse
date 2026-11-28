# DECISOES — FlowPulse

Registro das decisões de projeto, alternativas consideradas e trade-offs.
Leitura recomendada junto com o `README.md` (como rodar) e o código (como está).

---

## 1. Escopo e domínio

**Decisão:** painel operacional de agendamento (barbearias, salões, clínicas
pequenas) com dados simulados, sessão JWT, RBAC de 3 papéis, dark mode e
filtros sincronizados com a URL.

**Por que:** um domínio real o bastante para demonstrar CRUD, regras de
negócio (conflito de horário, status, escopo por unidade) e autorização,
pequeno o bastante para caber num portfólio/boilerplate.

**Alternativa descartada:** domínio genérico ("TODO app") — não demonstra
regras de negócio nem multi-tenant.

---

## 2. Next.js 16.4.6 (breaking changes)

Este projeto **não** é o Next.js do treinamento do modelo. Mudanças adotadas:

| Antigo (≤14/15) | Aqui (16.4.6) |
|---|---|
| `middleware.ts` | `src/proxy.ts` com `export function proxy()` (runtime nodejs) |
| `cookies()`, `searchParams` síncronos | APIs assíncronas (`await cookies()`, `searchParams` é `Promise`) |
| `next lint` | CLI do ESLint (`npm run lint` → `eslint`) |
| `revalidateTag(tag)` | exige 2º argumento (não usado aqui — sem ISR de dados) |
| — | `cacheComponents` + `partialPrefetching` habilitados |

**Trade-off:** o guia oficial de auth com Cache Components exige que leituras
de sessão fiquem atrás de `<Suspense>` (ou `export const instant = false`).
Adotamos Suspense em:

- `(app)/layout.tsx` → fallback = `ShellSkeleton` (shell inteiro);
- `(auth)/login/page.tsx` → fallback = esqueleto do formulário;
- páginas com `useSearchParams` (`agenda`, `clientes`) → fallback dedicado.

Sem essa fronteira, o Next faz bailout e o conteúdo só aparece após a
hidratação (o HTML cru fica sem a tabela/filtros — verificado na prática).

---

## 3. Landing page 100% estática

**Decisão:** a página `/` não lê sessão. CTAs apontam para `/login`, que já
redireciona usuários autenticados.

**Por quê:** leitura de cookie no prerender quebrava o build (erro
`blocking-prerender-dynamic`). Manter a landing estática preserva o maior
ganho de PPR: HTML instantâneo.

**Trade-off:** o botão "Entrar na demo" não sabe se você já está logado — o
redirect acontece em `/login`. Custo: um hop. Ganho: landing em cache estático.

---

## 4. Autenticação: JWT no cookie httpOnly

**Decisão:** sessão como JWT HS256 (biblioteca `jose`) no cookie
`flowpulse_session`, com `httpOnly`, `sameSite=lax`, `secure` em produção,
`issuer`/`audience` validados e expiração de 8h. Senhas com **scrypt**
(`crypto.scryptSync`, salt aleatório de 16 bytes, parâmetros no hash).

**Alternativas descartadas:**

- *Session id em banco:* exige persistência — incompatível com o objetivo de
  demo sem infra. A porta `AuthRepository` permite evoluir para isso.
- *NextAuth:* peso e abstração maiores do que o escopo pede; a lógica de
  verificação é ~40 linhas testáveis.

**Trade-off:** sem revogação por token (logout limpa o cookie; um token
roubado vale até expirar). Mitigação: TTL curto (8h) + cookie httpOnly
(inacessível a JS/XSS). Em produção com backend real, trocar por session id
ou adicionar denylist — ver "Próximos passos".

As contas demo e seu preenchimento automático existem apenas fora de
produção. O registry recusa o repositório de autenticação mock em produção;
é necessário configurar um `AuthRepository` real antes de publicar.

**Timing-safe:** o login compara a senha sempre (inclusive quando o e-mail não
existe), usando um hash dummy — não vaza existência de conta por medição de
tempo.

---

## 5. RBAC por permissão (não por papel na UI)

**Decisão:** a matriz vive em `src/auth/rbac.ts` (`can(role, permission)` —
função pura, testável sem request). Toda página/ação chama
`requirePermission(...)` **perto dos dados**; o `proxy.ts` faz só a guarda
grossa por prefixo de rota.

**Navegação:** os itens do menu filtram por `navItems[].requiredPermission`,
calculado no servidor no `AppShell`.

**Detalhe importante (bug real encontrado):** os itens de menu contêm ícones
(funções) e **não podem ser serializados** para componentes cliente. O
`AppShell` passa apenas `allowedHrefs: string[]`; os componentes de layout
importam `config/nav` do lado do cliente. Funções nunca cruzam a fronteira RSC
(erro `"Functions cannot be passed directly to Client Components"`).

---

## 6. Segurança em camadas

1. **`src/proxy.ts` (borda):** redirect para `/login` sem sessão em rotas
   privadas; `/login` → `/dashboard` se autenticado; `/configuracoes`
   exige `admin`; headers (`X-Content-Type-Options`, `X-Frame-Options: DENY`,
   `Referrer-Policy`, `Permissions-Policy`, `COOP/CORP`, HSTS em produção).
2. **CSP com nonce por request** em rotas dinâmicas + `strict-dynamic`.
   **Trade-off:** a landing é pré-renderizada no build — não existe request
   para gerar nonce — por isso ela recebe CSP estático sem nonce
   (`script-src 'self' 'unsafe-inline'`). Em produção, servir a landing por
   CDN com CSP própria ou migrar para nonce via tag de build.
3. **Guardas de página/ação:** `requireSession`/`requirePermission` (2ª
   camada). `notFound()` em ID inexistente **ou de outra unidade** — resposta
   idêntica, sem vazar existência (defesa anti-IDOR).
4. **Validação Zod** no cliente (UX) e **no servidor (autoritativa)**.
5. **Rate limit** no login (5/min por conta, janela fixa em memória),
   sem confiar no `x-forwarded-for` controlado pelo cliente. Buckets têm limite
   de capacidade e novas chaves falham fechadas quando esse limite é atingido.
   **Trade-off:** single-instance; em produção distribuída, Redis/Upstash
   mantendo a mesma assinatura de `rateLimit()`.
6. **Open redirect:** `safeInternalPath()` valida `?next=` (só caminho
   interno, sem `//`, sem protocolo).
7. **Erros:** `AppError` com código estável + mensagem pública; stack/detalhe
   só no `logger` do servidor. `error.tsx`/`global-error.tsx` mostram mensagens
   seguras com ação de retry.
8. **Env:** `src/lib/core/env.ts` valida `JWT_SECRET` (≥32 chars) em runtime e
   falha rápido. Nenhum segredo com `NEXT_PUBLIC_`.

---

## 7. Arquitetura: portas e adaptadores

```
features/  → schemas (Zod), Server Actions, componentes de UI da feature
services/  → ports/ (interfaces) + mock/ (adaptadores) + registry.ts
types/     → domínio puro (sem React, sem Next, sem I/O)
lib/       → core (Result, AppError, env, logger…), format, hooks, validation
```

- **DIP:** páginas chamam `get*Repository()` do `registry.ts`; trocar mock →
  API real = criar `services/http/*` com a mesma assinatura e alterar só o
  registry.
- **ISP:** `AgendamentoReader`/`AgendamentoWriter` separados — páginas só
  enxergam leituras; escrita exclusiva de Server Actions com permissão.
- **`Result<T>`** em vez de throw nos repositórios: erros de negócio
  (conflito, não encontrado) viram valores tratáveis; `throw` é reservado
  para bugs.
- **`server-only`** em todo módulo de dados/auth — vazaria `AuthUser`
  (com `passwordHash`) para o bundle do cliente? Não: o import impede.
- **Contexto por unidade:** toda query recebe `RepositoryContext`
  (`userId`, `role`, `unidade`) — escopo de tenant em um lugar só.

**Por que não camada de "serviços" separada?** As regras de negócio vivem nos
adaptadores (ex.: conflito de horário) e nas actions (ex.: "ativo não pode
ser criado no passado"). Uma camada intermediária só repassaria chamadas —
violaria YAGNI. Se as regras crescerem, extrair `services/agendamento/
service.ts` é mecânico.

---

## 8. Dados mockados em memória

**Decisão:** seed determinístico (nomes/telefones fixos, datas relativas ao
dia atual para a demo "viva"), latência simulada de 150ms (exercita skeletons)
e `failureRate` configurável para demonstrar estados de erro.

**Trade-offs:**

- reiniciar o servidor zera alterações — aceitável para demo/boilerplate;
- `Math.random()` só em `failureRate` (fora do caminho de prerender);
- o seed usa `new Date()` na criação do banco (request-time), nunca durante
  prerender — exigência do Cache Components (build quebra com `new Date()`
  instável, erro encontrado e corrigido na landing).

---

## 9. Filtros na URL

**Decisão:** `date`, `status`, `q`, `page` vivem na query string. A página
(server) lê `searchParams`, valida com `queryString`/`queryInt` (defensivo:
`string[]`, limites, fallback) e busca já filtrada no repositório.

- Busca com **debounce de 300ms** (`useDebouncedValue`);
- navegações com **`router.replace`** (última escrita vence — respostas fora
  de ordem não sobrescrevem filtros mais recentes; `push` poluiria o
  histórico a cada tecla);
- `date`/`status` são **controlados pela URL** (sem estado local espelhado —
  evita dessincronização; o lint `react-hooks/set-state-in-effect` forçou e
  melhorou isso);
- estado compartilhável: copiar a URL reproduz exatamente a tela.

---

## 10. Server Actions vs. rotas de API

**Decisão:** mutations exclusivamente via Server Actions (`"use server"`),
formulários com `useActionState` (erros por campo + pending state nativo).

**Por quê:** CSRF é coberto pelo origin check do Next; não precisamos de
rotas `/api` para o escopo. A troca para API routes (cliente mobile) seria
adicionar rotas que chamam as mesmas portas.

**Exceção:** o drawer de clientes não faz redirect no sucesso — retorna estado
`{ok, message}` para o cliente fechar o drawer e `router.refresh()`. A agenda,
por viver em página inteira, usa `redirect()` (padrão PRG).

---

## 11. Design system e dark mode

- Tokens em `globals.css` (`--surface`, `--fg`, `--border-input`…) com
  escala `brand` (petróleo) + neutros com cast verde (porcelana/tinta);
  contraste do input em 4.9:1. Direção visual completa na §15.
- **Anti-FOUC:** script inline em `theme-init.tsx` roda antes da hidratação;
  o `ThemeProvider` lê a classe `.dark` via **`useSyncExternalStore`** (store
  externo real, com `emitChange()`) — sem `setState` em efeito (regra
  `react-hooks/set-state-in-effect` do ESLint).
- `@custom-variant dark` + classe `.dark` no `<html>` (padrão Tailwind v4).
- Primitivas próprias (`button`, `modal`, `field`…) em vez de shadcn/ui:
  zero dependência de gerador, controle total dos tokens e do a11y
  (o `Modal` tem focus-trap, Esc, devolução de foco e trava o scroll).
- Animações respeitam `prefers-reduced-motion`.

---

## 12. TypeScript strict

Flags além do default: `noUncheckedIndexedAccess`, `noImplicitOverride`,
`noFallthroughCasesInSwitch`, `verbatimModuleSyntax`. **Zero `any`** —
índices de array são tratados com checagem (`pick()` do seed lança erro em
lista vazia em vez de `!`).

**Por quê:** o boilerplate é o produto; um `any` silencioso rebaixa o
padrão de quem clonar.

---

## 13. Testes (Vitest 5 + Testing Library)

**Decisão:** suíte de 143 testes em 21 arquivos, colocalizados com o código
(`*.test.ts(x)`), executados em jsdom. Quatro frentes:

1. **Regras puras** — `Result`/`AppError`, rate limit, `safeInternalPath`,
   leitura de query params, datas, telefone, moeda, busca e schemas Zod
   (incluindo o expediente);
2. **Domínio** — matriz RBAC, hash/verify de senha e os repositórios mock
   (filtros, paginação, conflito de horário, escopo por unidade, cancelamento,
   duplicidade por tenant e clamp de página);
3. **Servidor** — JWT (assinatura, issuer/audience, expiração e payload),
   guards `requirePermission`, rate limit por conta no login, regra de horário
   passado na `saveAgendamentoAction` e `proxy` (guardas de rota + headers);
4. **Interface** — Modal acessível, badge de status, estado vazio e debounce.

**Arquitetura que pagou:** repositórios por injeção (`registry`), funções
puras (`can`, `isPastSlot`, `safeInternalPath`) e `MOCK_CONFIG` mutável
(latência/falha) como seam único de teste — sem `any` e sem mocks hacks.

**Bugs reais encontrados pelos testes (e corrigidos na origem):**

- `2026-02-30` passava na validação de data: o `Date` do JS rola para 02/03.
  Agora `isValidDateKey` compara a chave com a data devolvida e
  `dateKeySchema` usa essa validação;
- o repositório de clientes confiava na normalização do telefone feita pela
  action — `(11) 98765-4321` e `11987654321` passavam pela checagem de
  duplicidade. Agora o adapter normaliza (defesa em profundidade);
- filtro de data da agenda aceitava formatos impossíveis (`2026-13-01`):
  passou a usar `isValidDateKey`;
- a busca de clientes por nome **não filtrava nada**: o ramo de telefone usava
  `telefone.includes(q.replace(/\D/g, ""))` e, sem dígitos na consulta,
  `includes("")` é sempre verdadeiro — qualquer termo devolvia a lista inteira
  (o teste antigo não pedia o total, então passava; hoje o teste exige
  `total === 1`).

**Trade-off / fronteira:** async Server Components (páginas) não são
suportados pelo Vitest (limite documentado pelo próprio Next). Server Actions,
guards e `proxy` **são** testados por unidade, mas com seams — mocks de
`guards`/`registry`/`navigation` — porque o `redirect()` real e os cookies do
Next só existem no runtime. O que depende do navegador inteiro (render das
páginas, cookies reais, fluxo completo) continua sendo E2E/validação manual.
As páginas são excluídas do relatório de cobertura para não distorcer o
número; o que não é exercitado aparece como lacuna explícita (§14), não como
falsa cobertura.

**Cobertura:** ~54% de statements no conjunto `src/` (excluindo páginas). O
número reflete que o restante do código é UI de layout e o cerne testável
(regras, domínio, repositórios, auth e borda) está coberto.

---

## 14. Limitações conhecidas

- Dados em memória (sem persistência), rate limit single-instance e ausência de
  adapter real de autenticação (o mock é bloqueado em produção).
- CSP da landing usa `unsafe-inline` (ver §6.2).
- Sem revogação de token antes da expiração (ver §4).
- `revalidatePath` nas actions de clientes refaz o cache de rota; com dados
  reais, considerar `revalidateTag`.
- Seed gera ~41 agendamentos fixos; não há UI de gestão de serviços/preços
  (catálogo é código — `SERVICOS`).
- Async Server Components (páginas) não são cobertos por teste de unidade
  (limite do Vitest — §13); Server Actions, guards e `proxy` são testados
  com mocks dos vizinhos. A lacuna restante é de E2E, não de design.
- Cobertura de ~54% no conjunto `src/`: concentrada nas regras e no domínio,
  como planejado.

---

## 15. Direção visual (redesign)

**Problema:** a UI seguia os defaults de template — eyebrows em CAIXA ALTA
rastreada, três grades de cards idênticos, paleta teal/zinc do Tailwind e
tipografia sem identidade (as variáveis `--font-geist-sans`/`--font-geist-mono`
referenciadas no CSS nem eram carregadas; o app caía na fonte do sistema).

**Decisões:**

- **Tipografia:** Archivo como família única de texto/display (grotesca com
  energia de sinalização) e Geist Mono só para dados (horários, valores,
  métricas). Carregadas via `next/font/google` com variáveis CSS —
  auto-hospedadas, sem request externo em runtime e compatíveis com
  `font-src 'self'` da CSP (no build, o CSS sai em arquivo externo — não
  `<style>` inline — verificado na landing estática).
- **Cor:** neutros com leve cast verde (porcelana `#f6f7f4` / tinta `#141a16`
  no claro; `#0c110e` / `#eef2ed` no escuro) e escala `brand` aprofundada
  para petróleo (700 = `#0b726b`, contraste 5.8:1 com branco). Tokens
  semânticos e nomes de classe inalterados — o redesign se resolve nos
  tokens e nas páginas, sem quebrar componentes nem testes.
- **Motivo estrutural: a folha do dia.** A landing abre com o *pulse do dia* —
  faixa do expediente (08:00–19:00) com os agendamentos posicionados no
  tempo (confirmado sólido, pendente tracejado âmbar, concluído acinzentado),
  réguas horárias em hairline, tooltip no hover e entrada escalonada única
  (`.animate-rise`, respeitando `prefers-reduced-motion`). No painel, a mesma
  linguagem: indicadores numa faixa de células separadas por `gap-px` (o
  número em mono é o herói), listas e tabelas pautadas, horários/valores em
  mono e cabeçalhos em frase — sem CAIXA ALTA.
- **Menos chrome:** os eyebrows viraram títulos autoexplicativos; os grids de
  cards viraram linhas pautadas (problema), folha de especificação `gap-px`
  (recursos) e checklist (segurança); o CTA final virou faixa de marca de
  ponta a ponta; a marca passou a ser SVG próprio (`components/brand/
  pulse-mark.tsx`) em vez de ícone genérico em caixa.
- **Escopo deliberado:** primitivas (`button`, `badge`, `card`, `modal`…)
  mantiveram contrato, classes públicas e testes — mudou apresentação, não
  comportamento.
