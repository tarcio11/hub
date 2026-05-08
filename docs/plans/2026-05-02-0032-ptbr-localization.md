# Plan: Localização pt-BR — next-project

**Date**: 2026-05-02 00:32  
**Planned by**: Claude (rpi-plan)  
**Research source**: `docs/research/2026-05-01-2349-ptbr-localization.md`  
**Status**: Ready  
**Suggested branch**: `feat/ptbr-localization`

---

## Goal

O `next-project/` atualmente exibe **toda a interface em inglês** — ~150 strings hardcoded em ~15 arquivos, com `lang="en"` no root HTML e sem qualquer infraestrutura de i18n. Este plano migra a aplicação para **100% em português do Brasil**, com URL-based routing (`/pt-BR/...`) via `next-intl`, substituição de strings de data mockadas por objetos `Date` reais com `date-fns/locale/pt-BR`, e tradução completa de dados de projetos e iniciativas em `lib/data.ts`. O resultado final: `<html lang="pt-BR">`, todas as strings de UI em pt-BR, URLs na forma `/pt-BR/projects`, e formatação de datas/números respeitando a convenção brasileira.

---

## Design Decision

**Chosen approach**: next-intl com App Router e localePrefix `always` (`/pt-BR/...`)  
**Reason**: A pesquisa confirmou (seção "Respostas às Perguntas Abertas") que o projeto será pt-BR apenas, mas com roteamento URL-based explícito para facilitar extensão futura. next-intl é a biblioteca recomendada pela pesquisa para App Router, é compatível com Next.js 16, e fornece `useTranslations()`, `NextIntlClientProvider`, e middleware de locale prontos. A estrutura `app/[locale]/` acomoda o roteamento via middleware sem alterar a lógica de negócio.  
**Alternatives considered**: Abordagem de arquivo de constantes simples (`lib/strings.ts`) — descartada porque não suporta roteamento de locale, não escala para múltiplos idiomas no futuro, e não oferece integração com Server Components.

---

## Phases

---

### Phase 1: Instalar next-intl e criar arquivos de configuração

**Goal**: Ter next-intl instalado, configurado no plugin do Next.js, com middleware de locale e o arquivo de mensagens pt-BR completo — sem tocar ainda em nenhum arquivo de UI.  
**Depends on**: None  
**Research traceback**: "Nenhuma lib de i18n instalada" (Constraints & Risks); "Faltando: `next-project/i18n/config.ts`, `middleware.ts`, `lib/i18n.ts`, `i18n/locales/pt-BR.json`" (Missing Files); next-intl recomendado na pesquisa.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/package.json` | Adicionar `next-intl` às dependencies via `npm install next-intl` | Nenhuma lib de i18n existe — Constraints & Risks |
| `next-project/next.config.mjs` | Envolver config com `createNextIntlPlugin('./i18n/request.ts')` | next-intl exige plugin no Next.js config para funcionar com App Router |
| `next-project/i18n/routing.ts` *(novo)* | `defineRouting({ locales: ['pt-BR'], defaultLocale: 'pt-BR', localePrefix: 'always' })` | Define locale único com URLs explícitas `/pt-BR/...` — decisão de arquitetura da pesquisa |
| `next-project/i18n/request.ts` *(novo)* | `getRequestConfig` que retorna `messages` do JSON de pt-BR | Integração server-side do next-intl com App Router |
| `next-project/middleware.ts` *(novo)* | `createMiddleware(routing)` do next-intl | Faltando — pesquisa aponta como necessário para URL-based routing |
| `next-project/messages/pt-BR.json` *(novo)* | **Arquivo completo** com todas as ~150 strings traduzidas, organizadas por namespace: `layout`, `sidebar`, `commandMenu`, `statusIcons`, `projects`, `initiatives`, `projectLayout`, `projectOverview`, `projectActivity`, `projectDocumentation`, `projectRepositories`, `projectArchitecture`, `projectProperties`, `latestUpdate`, `pageHeader` | Inventário completo de strings da pesquisa (linhas 242–430) |

##### Conteúdo de `messages/pt-BR.json` (referência completa)

```json
{
  "layout": {
    "title": "Hub — Hub de Documentação",
    "description": "Hub centralizado de integração para Google Drive, GitHub, Kanbanize e arquivos locais."
  },
  "sidebar": {
    "searchLabel": "Pesquisar (⌘K)",
    "newLabel": "Novo",
    "inbox": "Caixa de entrada",
    "myDocs": "Meus docs",
    "workspace": "Espaço de trabalho",
    "projects": "Projetos",
    "initiatives": "Iniciativas",
    "views": "Visualizações",
    "more": "Mais",
    "integrations": "Integrações",
    "googleDrive": "Google Drive",
    "gitHub": "GitHub",
    "kanbanize": "Kanbanize",
    "yourTeams": "Seus times",
    "try": "Experimentar",
    "invitePeople": "Convidar pessoas",
    "connectGitHub": "Conectar GitHub",
    "help": "Ajuda",
    "primary": "Principal"
  },
  "commandMenu": {
    "placeholder": "Pesquisar projetos, docs, repositórios…",
    "noResults": "Nenhum resultado encontrado.",
    "navigate": "Navegar",
    "projects": "Projetos",
    "initiatives": "Iniciativas",
    "inbox": "Caixa de entrada",
    "views": "Visualizações",
    "integrations": "Integrações",
    "googleDrive": "Google Drive",
    "gitHub": "GitHub",
    "kanbanize": "Kanbanize",
    "localFiles": "Arquivos locais"
  },
  "statusIcons": {
    "status": {
      "backlog": "Backlog",
      "planned": "Planejado",
      "inProgress": "Em andamento",
      "completed": "Concluído",
      "cancelled": "Cancelado"
    },
    "health": {
      "onTrack": "No prazo",
      "atRisk": "Em risco",
      "offTrack": "Fora do prazo",
      "noUpdate": "Sem atualização"
    },
    "priority": {
      "noPriority": "Sem prioridade",
      "low": "Baixa",
      "medium": "Média",
      "high": "Alta",
      "urgent": "Urgente"
    },
    "integration": {
      "googleDrive": "Google Drive",
      "gitHub": "GitHub",
      "kanbanize": "Kanbanize",
      "localFile": "Arquivo local"
    }
  },
  "projects": {
    "crumb": "Projetos",
    "title": "Projetos",
    "allProjects": "Todos os projetos",
    "newProject": "Novo projeto",
    "groupBy": "Agrupar por",
    "filter": "Filtrar",
    "displayOptions": "Opções de exibição",
    "toggleSidebar": "Alternar painel lateral",
    "colName": "Nome",
    "colHealth": "Saúde",
    "colPriority": "Prioridade",
    "colLead": "Responsável",
    "colTargetDate": "Data alvo",
    "colDocs": "Docs",
    "colStatus": "Status"
  },
  "initiatives": {
    "crumb": "Iniciativas",
    "title": "Iniciativas",
    "allInitiatives": "Todas as iniciativas",
    "newInitiative": "Nova iniciativa",
    "colName": "Nome",
    "colHealth": "Saúde",
    "colOwner": "Responsável",
    "colTargetDate": "Data alvo",
    "colProgress": "Progresso"
  },
  "projectLayout": {
    "tabOverview": "Visão geral",
    "tabActivity": "Atividade",
    "tabDocumentation": "Documentação",
    "tabArchitecture": "Arquitetura",
    "tabRepositories": "Repositórios",
    "filter": "Filtrar",
    "displayOptions": "Opções de exibição",
    "toggleSidebar": "Alternar painel lateral"
  },
  "projectOverview": {
    "description": "Descrição",
    "progress": "Progresso",
    "complete": "% concluído",
    "issues": "issues",
    "docs": "docs",
    "milestone": "Marco"
  },
  "projectActivity": {
    "newComment": "Novo comentário",
    "comment": "Comentário",
    "update": "Atualização",
    "placeholder": "Deixe um comentário…",
    "attachFile": "Anexar arquivo",
    "submit": "Comentar",
    "react": "Reagir"
  },
  "projectDocumentation": {
    "title": "Documentação",
    "subtitle": "Todas as referências para",
    "search": "Pesquisar",
    "upload": "Enviar",
    "addLink": "Adicionar link"
  },
  "projectRepositories": {
    "title": "Repositórios",
    "emptyTitle": "Nenhum repositório vinculado",
    "emptyDescription": "Conecte o GitHub para exibir READMEs e pull requests recentes neste projeto.",
    "linkRepo": "Vincular repositório",
    "stars": "Estrelas",
    "openPRs": "Pull requests abertos",
    "defaultBranch": "Branch padrão"
  },
  "projectArchitecture": {
    "title": "Arquitetura",
    "subtitle": "Diagramas, especificações e decisões estruturais…",
    "emptyTitle": "Nenhuma nota de arquitetura ainda",
    "emptyDescription": "Vincule diagramas, RFCs e specs do Google Drive ou faça upload localmente.",
    "addNote": "Adicionar nota"
  },
  "projectProperties": {
    "properties": "Propriedades",
    "targetDate": "Data alvo",
    "moreProperties": "Mais propriedades",
    "resources": "Recursos",
    "addDocument": "Adicionar documento ou link…"
  },
  "latestUpdate": {
    "title": "Última atualização",
    "update": "Atualizar",
    "comment": "Comentário",
    "addReaction": "Adicionar reação"
  },
  "pageHeader": {
    "favorite": "Favoritar",
    "moreOptions": "Mais opções",
    "copyLink": "Copiar link",
    "notifications": "Notificações",
    "breadcrumb": "Navegação estrutural"
  }
}
```

#### Verification

```bash
cd next-project

# next-intl instalado
grep '"next-intl"' package.json

# Arquivos criados
ls i18n/routing.ts i18n/request.ts middleware.ts messages/pt-BR.json

# next.config.mjs envolvido com plugin
grep 'createNextIntlPlugin' next.config.mjs

# Build não quebrado (ainda sem [locale] — build pode falhar com erro de rota; OK para essa fase)
npm run build 2>&1 | head -30
```

---

### Phase 2: Reestruturar `app/` para `app/[locale]/`

**Goal**: Mover todos os arquivos de página e layout de `app/` para `app/[locale]/`, criando o segmento dinâmico de locale que o next-intl e o middleware exigem.  
**Depends on**: Phase 1 complete  
**Research traceback**: Decisão de URL-based routing (`/pt-BR/...`) — "Respostas às Perguntas Abertas"; "Faltando: `middleware.ts`" — Missing Files.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `app/[locale]/layout.tsx` *(mover de `app/layout.tsx`)* | Arquivo movido; recebe `params: { locale }` | Segmento `[locale]` exigido pelo next-intl App Router |
| `app/[locale]/page.tsx` *(mover de `app/page.tsx`)* | Arquivo movido | Idem |
| `app/[locale]/projects/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/initiatives/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/layout.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/activity/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/documentation/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/repositories/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/[locale]/projects/[slug]/architecture/page.tsx` *(mover)* | Arquivo movido | Idem |
| `app/globals.css` | Permanece em `app/` — importado no layout | CSS global não precisa de locale |

> **Nota de execução**: use `git mv` para preservar histórico. Exemplo:  
> `git mv app/layout.tsx app/[locale]/layout.tsx`  
> `git mv app/projects app/[locale]/projects`

#### Verification

```bash
cd next-project

# Estrutura correta criada
ls app/[locale]/layout.tsx
ls app/[locale]/projects/page.tsx
ls app/[locale]/projects/[slug]/layout.tsx

# app/layout.tsx e app/page.tsx NÃO devem mais existir na raiz
test ! -f app/layout.tsx && echo "OK - layout movido"

# Build deve compilar (vai ter erros de tradução — OK; erros de rota não devem existir)
npm run build 2>&1 | grep -E "error|Error" | grep -v "translation" | head -20
```

---

### Phase 3: Migrar Root Layout

**Goal**: Tornar `app/[locale]/layout.tsx` dinâmico — `lang` baseado no locale, metadados em pt-BR, e `NextIntlClientProvider` envolvendo a árvore de componentes.  
**Depends on**: Phase 2 complete  
**Research traceback**: PONTO 1 (`lang="en"` hardcoded em `app/layout.tsx:32`); PONTO 2 (metadados SEO hardcoded); "Entry Point & Data Flow" — toda a árvore parte daqui.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `app/[locale]/layout.tsx` | Ler `locale` de `params`; definir `<html lang={locale}>` dinâmico; exportar `metadata` com title/description de `messages/pt-BR.json`; envolver `children` com `NextIntlClientProvider messages={messages}` | PONTO 1 e PONTO 2 da cadeia de evidência |

```tsx
// app/[locale]/layout.tsx — estrutura da mudança
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const messages = await getMessages();
  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

#### Verification

```bash
cd next-project
npm run dev &
sleep 5

# Verificar lang="pt-BR" no HTML gerado
curl -s http://localhost:3000/pt-BR | grep 'lang='
# Esperado: lang="pt-BR"

# Verificar redirect de / para /pt-BR/
curl -s -o /dev/null -w "%{http_code} %{redirect_url}" http://localhost:3000/
# Esperado: 307 http://localhost:3000/pt-BR/

kill %1
```

---

### Phase 4: Migrar Camada de Dados (`lib/data.ts`)

**Goal**: Traduzir nomes, descrições e summaries de projetos/iniciativas para pt-BR e converter todas as strings de data mockadas (`"3min ago"`, `"Yesterday"`, `"Dec 18"`) em objetos `Date` reais.  
**Depends on**: Phase 1 complete (para confirmar date-fns já presente; independe das fases 2–3 em termos de código)  
**Research traceback**: PONTO 11 ("dados mock todos em inglês" — `lib/data.ts`); Constraint "Datas em `lib/data.ts` são strings pré-formatadas (`"3min ago"`, `"Yesterday"`, `"Dec 18"`) — precisam ser convertidas para objetos `Date`"; Decisão "Os dados de projetos/iniciativas em `lib/data.ts` devem ser traduzidos? → Sim".

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/data.ts` | Traduzir `name`, `description`, `summary`, `latestUpdate.body` de todos os projetos e iniciativas para pt-BR | Decisão explícita da pesquisa — "Para consistência total da experiência do usuário" |
| `next-project/lib/data.ts` | Substituir campo `latestUpdate.timeAgo: string` por `latestUpdate.date: Date` com valores `Date` reais (ex: `new Date(Date.now() - 3 * 60 * 1000)` para "3min ago") | Constraint: strings pré-formatadas impossibilitam formatação pt-BR automática |
| Todos os componentes que consomem `latestUpdate.timeAgo` | Atualizar para receber `Date` e formatar com `date-fns/formatDistanceToNow` com locale `ptBR` | Necessário para exibir datas em pt-BR dinamicamente |

> **Referência de formatação com date-fns (já instalado v4.1.0)**:
> ```ts
> import { formatDistanceToNow } from 'date-fns';
> import { ptBR } from 'date-fns/locale';
> formatDistanceToNow(project.latestUpdate.date, { addSuffix: true, locale: ptBR });
> // → "há 3 minutos"
> ```

#### Verification

```bash
cd next-project
npm run build 2>&1 | grep -c "error" | xargs -I{} sh -c 'echo "Build errors: {}"'

# Verificar que nenhuma string "ago" permanece como dado estático
grep -r '"ago"' lib/data.ts && echo "FAIL: ainda há strings de tempo" || echo "OK: strings de tempo removidas"
grep -r 'Yesterday\|Yesterday\|Dec\|Jan\|Feb\|Mar' lib/data.ts && echo "FAIL: ainda há datas em inglês" || echo "OK"
```

---

### Phase 5: Migrar Funções de Label de Status (`components/status-icons.tsx`)

**Goal**: Fazer `healthLabel()`, `priorityLabel()`, `projectStatusLabel()` e `integrationLabel()` retornarem strings em pt-BR usando as traduções de `messages/pt-BR.json`.  
**Depends on**: Phase 1 complete  
**Research traceback**: PONTO 6 ("4 funções de label hardcoded"); `status-icons.tsx:47-188` — único exemplo de centralização de strings na pesquisa; chamadas espalhadas em múltiplas páginas.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/components/status-icons.tsx` | Adicionar parâmetro `t: (key: string) => string` às 4 funções de label; substituir strings literais por chamadas `t('statusIcons.health.onTrack')` etc. | Funções são utilitárias (não são components), logo não podem usar `useTranslations()` diretamente — o caller passa `t` |
| Todos os call sites das 4 funções | Adicionar `const t = useTranslations()` e passar `t` como argumento | Necessário para o novo contrato das funções |

> **Padrão de refatoração** (manter assinatura backward-compatible opcionalmente):
> ```ts
> // Antes:
> export function healthLabel(health: HealthStatus): string { ... }
> 
> // Depois:
> export function healthLabel(health: HealthStatus, t: (k: string) => string): string {
>   const map: Record<HealthStatus, string> = {
>     'on-track':  t('statusIcons.health.onTrack'),
>     'at-risk':   t('statusIcons.health.atRisk'),
>     'off-track': t('statusIcons.health.offTrack'),
>     'no-update': t('statusIcons.health.noUpdate'),
>   };
>   return map[health] ?? health;
> }
> ```

#### Verification

```bash
cd next-project
npm run build 2>&1 | grep -E "^.*error" | head -20

# Nenhuma string em inglês nas 4 funções
grep -n '"On track"\|"At risk"\|"Off track"\|"In progress"\|"Backlog"\|"Planned"\|"Completed"\|"Cancelled"\|"No priority"\|"Low"\|"Medium"\|"High"\|"Urgent"' components/status-icons.tsx \
  && echo "FAIL: ainda há strings hardcoded" || echo "OK: strings migradas"
```

---

### Phase 6: Migrar Componentes de Navegação e Componentes Compartilhados

**Goal**: Traduzir todas as strings de `app-sidebar.tsx`, `command-menu.tsx` e `page-header.tsx` usando `useTranslations()` do next-intl.  
**Depends on**: Phase 3 complete (NextIntlClientProvider precisa estar no layout)  
**Research traceback**: PONTO 3 (~14 strings navegação hardcoded — `app-sidebar.tsx`); PONTO 4 (~12 strings busca/navegação hardcoded — `command-menu.tsx`); `page-header.tsx` — aria-labels hardcoded (linhas 376–382 do inventário).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/components/app-sidebar.tsx` | Adicionar `const t = useTranslations('sidebar')`; substituir todas as 14 strings literais por `t('...')` | PONTO 3 da cadeia de evidência |
| `next-project/components/command-menu.tsx` | Adicionar `const t = useTranslations('commandMenu')`; substituir strings de placeholder, grupo e itens | PONTO 4 |
| `next-project/components/page-header.tsx` | Adicionar `const t = useTranslations('pageHeader')`; substituir 5 aria-labels | Inventário linhas 376–382 |
| `next-project/components/project-properties.tsx` | Adicionar `const t = useTranslations('projectProperties')`; substituir 5 strings | Inventário linhas 358–365 |
| `next-project/components/latest-update.tsx` | Adicionar `const t = useTranslations('latestUpdate')`; substituir 4 strings; usar `date-fns` formatado com `ptBR` para `latestUpdate.date` | PONTO 10 + Phase 4 (campo date) |

#### Verification

```bash
cd next-project
npm run build 2>&1 | grep -c "error TS" | xargs -I{} sh -c 'echo "TypeScript errors: {}"'

# Nenhuma string alvo permanece hardcoded nos componentes migrados
for f in components/app-sidebar.tsx components/command-menu.tsx components/page-header.tsx; do
  grep -c '"Inbox"\|"Projects"\|"Search"\|"Favorite"\|"More options"' $f \
    && echo "FAIL in $f" || echo "OK: $f"
done
```

---

### Phase 7: Migrar Páginas

**Goal**: Traduzir todas as strings das páginas de listagem e detalhe de projeto usando `useTranslations()`.  
**Depends on**: Phase 3 complete (NextIntlClientProvider no layout) e Phase 5 complete (status-icons com nova assinatura)  
**Research traceback**: PONTOS 5, 7, 8, 9, 12, 13, 14, 15 da cadeia de evidência; inventário completo linhas 304–422.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `app/[locale]/projects/page.tsx` | `useTranslations('projects')` — title, crumb, headers de tabela, aria-labels | PONTO 5 + inventário linhas 304–321 |
| `app/[locale]/initiatives/page.tsx` | `useTranslations('initiatives')` — title, crumb, headers de tabela | Inventário linhas 323–334 |
| `app/[locale]/projects/[slug]/layout.tsx` | `useTranslations('projectLayout')` — 5 labels de tabs + 3 aria-labels | PONTO 7 + inventário linhas 336–346 |
| `app/[locale]/projects/[slug]/page.tsx` | `useTranslations('projectOverview')` — "Description", "Progress", "% complete", "issues", "docs", "Milestone" | PONTO 8 + inventário linhas 348–357 |
| `app/[locale]/projects/[slug]/activity/page.tsx` | `useTranslations('projectActivity')` — 7 strings | PONTO 12 + inventário linhas 384–393 |
| `app/[locale]/projects/[slug]/documentation/page.tsx` | `useTranslations('projectDocumentation')` — 5 strings | PONTO 13 + inventário linhas 395–403 |
| `app/[locale]/projects/[slug]/repositories/page.tsx` | `useTranslations('projectRepositories')` — 8 strings incl. empty states e sr-only | PONTO 14 + inventário linhas 405–413 |
| `app/[locale]/projects/[slug]/architecture/page.tsx` | `useTranslations('projectArchitecture')` — 6 strings incl. empty states | PONTO 15 + inventário linhas 415–422 |

#### Verification

```bash
cd next-project
npm run build

# Zero erros de build esperado aqui
echo "Build result: $?"

# Spot check: nenhuma das strings-alvo mais frequentes hardcoded nas páginas migradas
grep -rn '"Overview"\|"Activity"\|"Documentation"\|"Repositories"\|"Architecture"\|"Description"\|"Progress"' \
  app/[locale]/ \
  && echo "WARN: verifique strings remanescentes" || echo "OK: páginas limpas"
```

---

### Phase 8: Corrigir Formatação de Datas e Números

**Goal**: Garantir que `calendar.tsx` e `chart.tsx` usem explicitamente o locale `pt-BR` nas chamadas `toLocaleString` e formatações de data, eliminando a dependência do locale padrão do browser.  
**Depends on**: Phase 4 complete  
**Research traceback**: "Calendar usa `toLocaleString('default', ...)` — mesmo após migrar strings, formatação de datas no calendário pode não seguir pt-BR dependendo do browser do usuário" (Constraints & Risks); `chart.tsx` usa `item.value.toLocaleString()` sem locale (inventário implícito).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/components/ui/calendar.tsx:40` | Alterar `date.toLocaleString('default', { month: 'short' })` → `date.toLocaleString('pt-BR', { month: 'short' })` | Risk: "formatação de datas no calendário pode não seguir pt-BR dependendo do browser" |
| `next-project/components/ui/chart.tsx` | Alterar `item.value.toLocaleString()` → `item.value.toLocaleString('pt-BR')` em todos os call sites | Risk: formatação de números sem locale explícito |

#### Verification

```bash
cd next-project

# Verificar locale explícito em ambos os arquivos
grep 'toLocaleString' components/ui/calendar.tsx components/ui/chart.tsx

# Esperado: SOMENTE 'pt-BR' como argumento de locale — zero ocorrências de 'default' ou sem argumento
grep "toLocaleString('default')\|toLocaleString()" components/ui/calendar.tsx components/ui/chart.tsx \
  && echo "FAIL: locale padrão ainda presente" || echo "OK: locale pt-BR explícito"

# Build final limpo
npm run build && echo "BUILD OK"
npm run lint && echo "LINT OK"
```

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| **Omitir strings** — 150+ strings em 15 arquivos, alta chance de perder alguma | High | Med | Usar o inventário completo da pesquisa (linhas 242–430) como checklist; após Phase 7 fazer grep global por padrões de strings em inglês comuns (`"No "`, `"Add "`, `"New "`, `"Search"`) |
| **Componentes Radix UI / cmdk com texto interno em inglês** — ex: `cmdk` tem `"No results found."` interno | Med | Low | Sobrepor via prop `emptyMessage` ou wrapper; a pesquisa já listou como risco e a string está em `messages/pt-BR.json` para override |
| **Sem testes automatizados** — regressões de texto só detectadas visualmente | High | Med | Revisão manual de cada página no browser após Phase 7; criar um smoke-test simples com `curl` verificando ausência de strings em inglês key |
| **Reestruturação `app/[locale]/` quebra links internos** — qualquer `<Link href="/projects">` existente precisa virar `/pt-BR/projects` ou usar `createLocalizedPathnamesNavigation` | Med | High | Após Phase 2, buscar todos os `href=` hardcoded com `grep -rn 'href="/'` e atualizar para usar `useRouter` do next-intl ou prefixar com locale; resolver antes de Phase 6 |
| **`lib/data.ts` com Date objects quebra componentes que esperam string** | Med | High | Phase 4 atualiza simultaneamente os componentes que consomem o campo; não separar as mudanças em commits diferentes |
| **`next-intl` incompatível com Next.js 16.2.4** | Low | High | Verificar `npm info next-intl peerDependencies` antes de instalar; se necessário, usar a versão mais recente compatível (`next-intl@^3`) |

---

## Constraints

- **`lang="en"` hardcoded**: `app/layout.tsx:32` — ponto único de mudança resolvido na Phase 3. Evidência: `next-project/app/layout.tsx:32`
- **Datas são strings pré-formatadas**: `lib/data.ts` — `"3min ago"`, `"Yesterday"`, `"Dec 18"` precisam virar `Date` objects antes de qualquer formatação pt-BR. Evidência: `next-project/lib/data.ts` (PONTO 11)
- **`date-fns` v4 já instalado**: Disponível para formatação pt-BR sem instalar nova dependência. Evidência: `next-project/package.json` — `"date-fns": "4.1.0"`
- **Sem testes**: O projeto não possui nenhum arquivo de teste. A verificação de cada fase é 100% baseada em build + inspeção visual/curl. Evidência: "Test Files" — nenhum arquivo de teste encontrado.
- **Links internos devem ser atualizados**: Após criar `app/[locale]/`, qualquer `<Link href="/projects">` precisa virar `<Link href="/pt-BR/projects">` ou usar helpers do next-intl. Escopo identificado no planejamento, não explícito na pesquisa.

---

## Open Questions

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| `next-intl` suporta Next.js `16.2.4` na versão mais recente? | Phase 1 | Rodar `npm info next-intl peerDependencies` antes de instalar; usar `next-intl@3` se houver incompatibilidade com v4 |
| Links internos (`<Link href="...">`) estão hardcoded ou usam helpers? | Phase 2 | `grep -rn 'href="/' next-project/` para mapear todos antes de mover arquivos |
| `cmdk` (usado em `command-menu.tsx`) suporta override de texto "No results found."? | Phase 6 | Verificar props `CommandEmpty` do cmdk — já existe como componente separado, basta renderizar com texto traduzido |

---

## Conventions to Follow

- **`useTranslations(namespace)`** em Client Components e Server Components com next-intl; `getTranslations(namespace)` em funções async de Server Components — padrão next-intl App Router.
- **Namespaces por feature**: `'sidebar'`, `'commandMenu'`, `'projects'`, etc. — não usar namespace flat global. Padrão já definido no `messages/pt-BR.json` desta Phase 1.
- **Funções utilitárias (não-components) recebem `t` como parâmetro**: padrão para `status-icons.tsx` — não usar `getTranslations` fora de Server Components async.
- **`date-fns` com locale `ptBR` explícito**: `import { ptBR } from 'date-fns/locale'` — nunca deixar locale implícito. Evidência: `components/ui/calendar.tsx:40` e `chart.tsx`.
- **Nomes de marca não se traduzem**: "GitHub", "Google Drive", "Kanbanize" — mantidos iguais. Decisão explícita da pesquisa.
- **`git mv` para mover arquivos**: preservar histórico do git na reestruturação da Phase 2.

---

## Rollback

- **Phase 1**: `npm uninstall next-intl`, remover `i18n/`, `middleware.ts`, `messages/`, reverter `next.config.mjs`.
- **Phase 2**: `git mv app/[locale]/* app/` + `rmdir app/[locale]` — reverter estrutura de diretórios; confirmar com `npm run build`.
- **Phase 3–8**: Revert dos commits correspondentes via `git revert <sha>` ou `git checkout <sha> -- <file>`. Rodar `npm run build` após cada revert para confirmar estado limpo.
- **Rollback completo**: `git revert` de todos os commits da branch `feat/ptbr-localization` sem merge, ou simplesmente abandonar a branch e continuar na `main`.
