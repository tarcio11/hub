# Research: Localização pt-BR — next-project

**Date**: 2026-05-01 23:49
**Researched by**: Claude (rpi-research)
**Status**: Complete
**Informs**: Plano de implementação para tornar o next-project 100% em português do Brasil para usuários brasileiros

---

## Summary

> O projeto Next.js em `next-project/` não possui **nenhuma infraestrutura de internacionalização (i18n)**. Todos os textos de UI estão hardcoded em inglês — distribuídos em ~15 arquivos de componentes e páginas, somando aproximadamente **150+ strings em inglês** visíveis ao usuário. O ponto mais crítico é `app/layout.tsx`, que define `lang="en"` na raiz do HTML e metadados estáticos em inglês. A boa notícia: o projeto tem padrões que favorecem a extração (funções de label centralizadas em `status-icons.tsx`, labels estruturados como dados em tabs e breadcrumbs). A questão mais importante antes de começar: se o projeto será **apenas em pt-BR** (migração direta) ou **bilíngue** (com roteamento de locale), pois isso define toda a arquitetura de migração.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `next-project/app/layout.tsx` | Root layout — define `lang="en"` e metadados estáticos | `RootLayout`, `metadata` |
| `next-project/components/status-icons.tsx` | Funções que mapeiam enums → strings em inglês | `healthLabel()`, `priorityLabel()`, `projectStatusLabel()`, `integrationLabel()` |
| `next-project/components/app-sidebar.tsx` | Sidebar de navegação com 14+ strings hardcoded | `AppSidebar` |
| `next-project/components/command-menu.tsx` | Paleta de comandos/busca com strings hardcoded | `CommandMenu` |
| `next-project/lib/data.ts` | Dados mock com nomes, descrições e datas em inglês | `projects[]`, `initiatives[]`, `getProjectBySlug()` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `next-project/app/projects/page.tsx` | Página de listagem de projetos — headers de tabela e labels | `RootLayout` |
| `next-project/app/initiatives/page.tsx` | Página de iniciativas — headers e labels | `RootLayout` |
| `next-project/app/projects/[slug]/layout.tsx` | Layout de projeto — tabs hardcoded ("Overview", "Activity", etc.) | Todas as sub-páginas do projeto |
| `next-project/app/projects/[slug]/page.tsx` | Overview do projeto — "Description", "Progress", "% complete" | `ProjectLayout` |
| `next-project/app/projects/[slug]/activity/page.tsx` | Aba de atividade — "Comment", "Update", "Leave a comment…" | `ProjectLayout` |
| `next-project/app/projects/[slug]/documentation/page.tsx` | Aba de documentação — "Documentation", "Search", "Upload", "Add link" | `ProjectLayout` |
| `next-project/app/projects/[slug]/repositories/page.tsx` | Aba de repositórios — "Repositories", empty states | `ProjectLayout` |
| `next-project/app/projects/[slug]/architecture/page.tsx` | Aba de arquitetura — "Architecture", empty states | `ProjectLayout` |
| `next-project/components/project-properties.tsx` | Propriedades do projeto — "Properties", "Resources", "Target date" | `ProjectOverviewPage` |
| `next-project/components/latest-update.tsx` | Card de última atualização — "Latest update", "Update" | `ProjectOverviewPage` |
| `next-project/components/page-header.tsx` | Header com breadcrumbs e aria-labels hardcoded | Todas as páginas |
| `next-project/components/ui/calendar.tsx` | Calendário — usa `toLocaleString('default', ...)` sem locale explícito | Forms com data |
| `next-project/components/ui/chart.tsx` | Gráficos — usa `toLocaleString()` sem locale explícito | Páginas com métricas |
| `next-project/next.config.mjs` | Configuração Next.js — sem nenhuma config de i18n | Build |
| `next-project/package.json` | Dependências — `date-fns` v4.1.0 presente, sem lib de i18n | Build |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| *(nenhum arquivo de teste encontrado)* | — | Projeto inteiro sem testes |

### Missing Files
> Arquivos que deveriam existir mas não existem.

- `next-project/i18n/locales/pt-BR.json` — **Faltando**: Arquivo de traduções para pt-BR. Sem ele, não há como externalizar as strings.
- `next-project/i18n/locales/en.json` — **Faltando**: Arquivo de strings em inglês como baseline.
- `next-project/i18n/config.ts` — **Faltando**: Configuração central de i18n (locales suportados, locale padrão).
- `next-project/middleware.ts` — **Faltando**: Middleware de roteamento de locale (necessário se optar por URL-based routing `/pt-BR/...`).
- `next-project/lib/i18n.ts` — **Faltando**: Funções utilitárias `t()`, `useLocale()`, helpers de formatação de data/número.
- `next-project/README.md` — **Faltando**: Nenhuma documentação do projeto. Não há nenhuma referência a i18n ou planos de localização.

---

## How It Works

> Análise baseada em evidências do estado atual do código.

### Entry Point & Data Flow

`next-project/app/layout.tsx:32` — Define `<html lang="en">` hardcoded. Nenhum mecanismo dinâmico de locale.
→ `next-project/app/layout.tsx:16-18` — Metadados estáticos: `title: "Hub — Documentation Hub"`, `description: "Centralized integration hub..."`. Não localizados.
→ Todos os componentes filho recebem strings diretamente como literais JSX — não há contexto de locale sendo passado pela árvore de componentes.

`next-project/lib/data.ts` — Fonte de todos os dados de projetos e iniciativas. Contém nomes de projetos, summaries, descrições e datas **todos em inglês**. Datas são strings mockadas (`"3min ago"`, `"Yesterday"`, `"Dec 18"`) — não são objetos `Date`, impossibilitando formatação automática com pt-BR.

`next-project/components/status-icons.tsx:47-188` — Quatro funções (`projectStatusLabel`, `healthLabel`, `priorityLabel`, `integrationLabel`) recebem um enum e retornam uma string hardcoded em inglês via switch/case. Estas funções são chamadas em múltiplas páginas e são o único exemplo de centralização de strings no projeto.

### Key Components

**`RootLayout`** — `next-project/app/layout.tsx:26`
- **Does**: Define o wrapper HTML raiz da aplicação inteira
- **Takes**: `children: React.ReactNode`
- **Returns**: `<html lang="en">` com metadados e shell da aplicação
- **Assumes**: Idioma é sempre inglês; sem mecanismo de locale dinâmico

**`healthLabel()`** — `next-project/components/status-icons.tsx:86`
- **Does**: Mapeia enum `HealthStatus` → string de exibição
- **Takes**: `health: "on-track" | "at-risk" | "off-track" | "no-update"`
- **Returns**: `"On track"`, `"At risk"`, `"Off track"`, `"No update"`
- **Assumes**: Idioma sempre inglês; sem parâmetro de locale

**`projectStatusLabel()`** — `next-project/components/status-icons.tsx:47`
- **Does**: Mapeia enum `ProjectStatus` → string de exibição
- **Takes**: `status: ProjectStatus`
- **Returns**: `"Backlog"`, `"Planned"`, `"In progress"`, `"Completed"`, `"Cancelled"`
- **Assumes**: Idioma sempre inglês

**`priorityLabel()`** — `next-project/components/status-icons.tsx:138`
- **Does**: Mapeia enum `Priority` → string de exibição
- **Takes**: `priority: Priority`
- **Returns**: `"No priority"`, `"Low"`, `"Medium"`, `"High"`, `"Urgent"`
- **Assumes**: Idioma sempre inglês

**`AppSidebar`** — `next-project/components/app-sidebar.tsx`
- **Does**: Renderiza a navegação lateral com todos os itens de menu
- **Takes**: Props do sidebar (collapsed state, etc.)
- **Returns**: Sidebar com 14+ strings hardcoded ("Inbox", "My docs", "Projects", etc.)
- **Assumes**: Todos os labels são fixos e em inglês

**`Calendar` (UI component)** — `next-project/components/ui/calendar.tsx:40`
- **Does**: Formata nomes de meses para o calendário
- **Takes**: Props do DayPicker
- **Returns**: Mês formatado via `date.toLocaleString('default', { month: 'short' })`
- **Assumes**: `'default'` usa o locale do browser — não garantido ser pt-BR

### Call Chain to Bedrock

```
Usuário acessa qualquer página
  → next-project/app/layout.tsx:32 — <html lang="en"> HARDCODED
    → [Next.js: serve HTML com lang attribute em inglês]

Usuário vê listagem de projetos (/projects)
  → next-project/app/projects/page.tsx:9 — PageHeader({ crumbs: [{ label: "Projects" }] })
  → next-project/app/projects/page.tsx:14 — <h1>"Projects"</h1> HARDCODED
  → next-project/app/projects/page.tsx:24-32 — Headers: "Name","Health","Priority","Lead","Target date","Docs","Status" HARDCODED
  → next-project/components/projects-table.tsx:20 — ProjectsTable({ projects })
    → next-project/components/status-icons.tsx:86 — healthLabel(project.health)
      → switch/case → "On track" / "At risk" / etc. HARDCODED EN-US
    → next-project/components/status-icons.tsx:138 — priorityLabel(project.priority)
      → switch/case → "High" / "Low" / etc. HARDCODED EN-US

Usuário vê detalhe de projeto (/projects/auth-service)
  → next-project/app/projects/[slug]/layout.tsx:20-26 — tabs array com labels HARDCODED
    ["Overview", "Activity", "Documentation", "Architecture", "Repositories"]
  → next-project/app/projects/[slug]/page.tsx:52 — "Description" HARDCODED
  → next-project/app/projects/[slug]/page.tsx:63 — "{N}% complete" HARDCODED
  → next-project/components/latest-update.tsx:11 — "Latest update" HARDCODED
    → next-project/lib/data.ts — project.latestUpdate.timeAgo = "3min ago" HARDCODED EN-US STRING

Formatação de datas no calendário
  → next-project/components/ui/calendar.tsx:40
    → date.toLocaleString('default', { month: 'short' })
      → [external: Browser Intl API — usa locale do browser, não garantido pt-BR]

Formatação de números em gráficos
  → next-project/components/ui/chart.tsx
    → item.value.toLocaleString()
      → [external: Browser Intl API — usa locale do browser default]
```

---

## Patterns & Conventions

### Conventions in Use
| Pattern | Exemplo | Notas |
|---------|---------|-------|
| String literal direto no JSX | `<span>Projects</span>` | Padrão dominante — sem extração |
| Label como prop de objeto | `{ label: "Inbox" }` em `app-sidebar.tsx:77` | Favorece extração para i18n |
| Funções de label centralizadas | `healthLabel()`, `priorityLabel()` em `status-icons.tsx` | Único padrão de centralização existente |
| `aria-label` hardcoded | `aria-label="New project"` em `app/projects/page.tsx:18` | Espalhado em múltiplos componentes |
| Tabs como array de dados | `[{ label: "Overview", href: "..." }]` em `[slug]/layout.tsx` | Favorece extração |

### Inconsistencies

- **Strings em 3 lugares diferentes**: inline JSX, objetos de dados, e funções de label — sem padrão único
- **Sem arquivo de constantes de UI**: não existe `constants/strings.ts` ou equivalente
- **`aria-label` não centralizados**: alguns componentes têm helper functions, outros têm literal strings
- **Dados temporais pré-formatados**: `lib/data.ts` usa strings como `"3min ago"` em vez de objetos `Date`, impossibilitando formatação automática
- **`toLocaleString('default', ...)` no Calendar**: usa locale do browser em vez de locale da aplicação — inconsistente com o resto

---

## Constraints & Risks

- **Constraint**: `lang="en"` hardcoded em `next-project/app/layout.tsx:32` — ponto único de mudança para o atributo HTML, mas nenhuma arquitetura suporta mudança dinâmica.
- **Constraint**: Datas em `next-project/lib/data.ts` são strings pré-formatadas (`"3min ago"`, `"Yesterday"`, `"Dec 18"`) — precisam ser convertidas para objetos `Date` antes de qualquer formatação pt-BR poder ser aplicada.
- **Constraint**: Nenhuma lib de i18n instalada — qualquer abordagem de tradução requer instalar dependência nova (`next-intl` recomendado para App Router).
- **Risk**: 150+ strings em ~15 arquivos — migração manual com alto risco de omitir alguma string.
- **Risk**: Calendar usa `toLocaleString('default', ...)` — mesmo após migrar strings, formatação de datas no calendário pode não seguir pt-BR dependendo do browser do usuário.
- **Risk**: Sem testes no projeto — qualquer mudança de texto não tem cobertura automatizada; regressões só serão detectadas visualmente.
- **Risk**: `lib/data.ts` contém dados de negócio (nomes de projetos, descrições) em inglês — a decisão de traduzir esses dados ou mantê-los em inglês afeta o escopo total da migração.
- **Risk**: Componentes Radix UI (via shadcn/ui) têm textos internos em inglês (ex: `"No results found."` no Command) — precisam de override via props de locale ou wrappers.

---

## Open Questions

| Question | Why it matters | How to answer it |
|----------|---------------|-----------------|
| O projeto será **apenas pt-BR** ou **bilíngue (pt-BR + en)**? | Define toda a arquitetura: migração direta vs. next-intl com roteamento de locale | Decisão do product owner |
| Os dados de projetos/iniciativas em `lib/data.ts` devem ser traduzidos? | Se sim, dobra o escopo; se não, usuário verá nomes de projetos em inglês | Decisão do product owner |
| As datas mockadas em `lib/data.ts` serão substituídas por `Date` objects reais? | Necessário para formatação automática com pt-BR (date-fns locale) | Definir fonte de dados real vs. continuar mock |
| Roteamento de locale: URL-based (`/pt-BR/...`), cookie, ou header `Accept-Language`? | Afeta estrutura de URLs e middleware necessário | Decisão de arquitetura |
| Nomes de produtos de terceiros ("GitHub", "Google Drive", "Kanbanize") devem ser traduzidos ou mantidos? | Nomes de marca geralmente não se traduzem, mas labels como "Local file" sim | Convenção de i18n do produto |

---

---

## Respostas às Perguntas Abertas

| Question | Answer | Rationale |
|----------|--------|-----------|
| O projeto será **apenas pt-BR** ou **bilíngue (pt-BR + en)**? | Apenas pt-BR | Foco em mercado brasileiro; menor complexidade de implementação; sem necessidade de manter strings em inglês |
| Os dados de projetos/iniciativas em `lib/data.ts` devem ser traduzidos? | Sim, serão traduzidos | Para consistência total da experiência do usuário; dados de negócio visíveis ao usuário devem estar no mesmo idioma da interface |
| As datas mockadas em `lib/data.ts` serão substituídas por `Date` objects reais? | Sim, serão substituídas por `Date` objects | Necessário para formatação automática e correta de datas em pt-BR usando date-fns locale |
| Roteamento de locale: URL-based (`/pt-BR/...`), cookie, ou header `Accept-Language`? | URL-based routing (`/pt-BR/...`) | Mais explícito e fácil de testar; permite suporte futuro para múltiplos idiomas; alinhado com práticas comuns de i18n em Next.js |
| Nomes de produtos de terceiros ("GitHub", "Google Drive", "Kanbanize") devem ser traduzidos ou mantidos? | Manter nomes de marca, traduzir labels genéricos | Nomes de marca são reconhecidos globalmente e geralmente não se traduzem; labels como "Local file" ou "Search" devem ser traduzidos para manter a consistência do idioma |

---

## Chain of Evidence

```
[Usuário abre o browser em qualquer URL do next-project]
  → next-project/app/layout.tsx:26 RootLayout()
    → next-project/app/layout.tsx:32 <html lang="en">        [PONTO 1: atributo lang hardcoded]
    → next-project/app/layout.tsx:16-18 metadata { title, description }  [PONTO 2: metadados SEO hardcoded en-US]
    → next-project/components/app-shell.tsx AppShell()
      → next-project/components/app-sidebar.tsx AppSidebar()            [PONTO 3: ~14 strings navegação hardcoded]
      → next-project/components/command-menu.tsx CommandMenu()          [PONTO 4: ~12 strings busca/navegação hardcoded]
      → {page children}
        → next-project/app/projects/page.tsx                            [PONTO 5: headers tabela hardcoded]
          → next-project/components/projects-table.tsx
            → next-project/components/status-icons.tsx healthLabel()    [PONTO 6: 4 funções de label hardcoded]
        → next-project/app/projects/[slug]/layout.tsx                  [PONTO 7: tabs hardcoded]
          → next-project/app/projects/[slug]/page.tsx                  [PONTO 8: "Description", "Progress", "% complete"]
            → next-project/components/project-properties.tsx           [PONTO 9: "Properties", "Resources", "Target date"]
            → next-project/components/latest-update.tsx                [PONTO 10: "Latest update", timeAgo en-US]
              → next-project/lib/data.ts                               [PONTO 11: dados mock todos em inglês]
          → next-project/app/projects/[slug]/activity/page.tsx         [PONTO 12: "Comment", "Update", placeholder]
          → next-project/app/projects/[slug]/documentation/page.tsx    [PONTO 13: "Documentation", "Search", "Upload"]
          → next-project/app/projects/[slug]/repositories/page.tsx     [PONTO 14: "Repositories", empty states]
          → next-project/app/projects/[slug]/architecture/page.tsx     [PONTO 15: "Architecture", empty states]
```

---

## Inventário Completo de Strings em Inglês

### Navegação & Sidebar (`components/app-sidebar.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"hub"` | ~49 | Logo/nome do produto |
| `"Search (⌘K)"` | ~57 | aria-label botão de busca |
| `"New"` | ~64 | aria-label botão novo |
| `"Inbox"` | ~77 | Label de navegação |
| `"My docs"` | ~84 | Label de navegação |
| `"Workspace"` | ~90 | Título de seção |
| `"Projects"` | ~94 | Label de navegação |
| `"Initiatives"` | ~100 | Label de navegação |
| `"Views"` | ~106 | Label de navegação |
| `"More"` | ~112 | Label de navegação |
| `"Integrations"` | ~118 | Título de seção |
| `"Google Drive"` | ~122 | Label de integração |
| `"GitHub"` | ~129 | Label de integração |
| `"Kanbanize"` | ~133 | Label de integração |
| `"Your teams"` | ~140 | Título de seção |
| `"Try"` | ~169 | Label de CTA |
| `"Invite people"` | ~173 | Label de ação |
| `"Connect GitHub"` | ~179 | Label de ação |
| `"Help"` | ~188 | aria-label |
| `"Primary"` | ~39 | aria-label do aside (acessibilidade) |

### Paleta de Comandos (`components/command-menu.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Search projects, docs, repos…"` | ~31 | Placeholder de input |
| `"No results found."` | ~33 | Mensagem de estado vazio |
| `"Navigate"` | ~35 | Cabeçalho de grupo |
| `"Projects"` | ~38 | Item de navegação |
| `"Initiatives"` | ~42 | Item de navegação |
| `"Inbox"` | ~44 | Item de navegação |
| `"Views"` | ~50 | Item de navegação |
| `"Integrations"` | ~78 | Cabeçalho de grupo |
| `"Google Drive"` | ~81 | Item de integração |
| `"GitHub"` | ~84 | Item de integração |
| `"Kanbanize"` | ~87 | Item de integração |
| `"Local files"` | ~93 | Item de integração |

### Labels de Status (`components/status-icons.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Backlog"` | ~50 | Status de projeto |
| `"Planned"` | ~52 | Status de projeto |
| `"In progress"` | ~54 | Status de projeto |
| `"Completed"` | ~56 | Status de projeto |
| `"Cancelled"` | ~58 | Status de projeto |
| `"On track"` | ~89 | Status de saúde |
| `"At risk"` | ~91 | Status de saúde |
| `"Off track"` | ~93 | Status de saúde |
| `"No update"` | ~95 | Status de saúde |
| `"No priority"` | ~141 | Prioridade |
| `"Low"` | ~143 | Prioridade |
| `"Medium"` | ~145 | Prioridade |
| `"High"` | ~147 | Prioridade |
| `"Urgent"` | ~149 | Prioridade |
| `"Google Drive"` | ~180 | Label de integração |
| `"GitHub"` | ~182 | Label de integração |
| `"Kanbanize"` | ~184 | Label de integração |
| `"Local file"` | ~186 | Label de integração |

### Página de Projetos (`app/projects/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Projects"` (crumb) | ~9 | Breadcrumb |
| `"Projects"` (h1) | ~14 | Título da página |
| `"All projects"` | ~31 | Label de filtro |
| `"New project"` | ~18 | aria-label botão |
| `"Group by"` | ~35 | aria-label botão |
| `"Filter"` | ~42 | aria-label botão |
| `"Display options"` | ~45 | aria-label botão |
| `"Toggle right sidebar"` | ~48 | aria-label botão |
| `"Name"` | (tabela) | Cabeçalho de coluna |
| `"Health"` | (tabela) | Cabeçalho de coluna |
| `"Priority"` | (tabela) | Cabeçalho de coluna |
| `"Lead"` | (tabela) | Cabeçalho de coluna |
| `"Target date"` | (tabela) | Cabeçalho de coluna |
| `"Docs"` | (tabela) | Cabeçalho de coluna |
| `"Status"` | (tabela) | Cabeçalho de coluna |

### Página de Iniciativas (`app/initiatives/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Initiatives"` (crumb) | ~10 | Breadcrumb |
| `"Initiatives"` (h1) | ~14 | Título da página |
| `"All initiatives"` | ~29 | Label de filtro |
| `"New initiative"` | ~18 | aria-label botão |
| `"Name"` | ~35 | Cabeçalho de coluna |
| `"Health"` | ~36 | Cabeçalho de coluna |
| `"Owner"` | ~37 | Cabeçalho de coluna |
| `"Target date"` | ~38 | Cabeçalho de coluna |
| `"Progress"` | ~39 | Cabeçalho de coluna |

### Layout do Projeto (`app/projects/[slug]/layout.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Overview"` | ~19 | Label de tab |
| `"Activity"` | ~20 | Label de tab |
| `"Documentation"` | ~21 | Label de tab |
| `"Architecture"` | ~22 | Label de tab |
| `"Repositories"` | ~23 | Label de tab |
| `"Filter"` | ~54 | aria-label |
| `"Display options"` | ~57 | aria-label |
| `"Toggle right sidebar"` | ~60 | aria-label |

### Overview do Projeto (`app/projects/[slug]/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Description"` | ~45 | Heading de seção |
| `"Progress"` | ~55 | Heading de seção |
| `"% complete"` | ~63 | Label inline |
| `"issues"` | ~67 | Label inline |
| `"docs"` | ~67 | Label inline |
| `"Milestone"` | ~73 | Label de seção |

### Propriedades do Projeto (`components/project-properties.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Properties"` | ~22 | Heading de seção |
| `"Target date"` | ~42 | Label de propriedade |
| `"More properties"` | ~55 | aria-label botão |
| `"Resources"` | ~64 | Heading de seção |
| `"Add document or link…"` | ~76 | Placeholder / label de ação |

### Última Atualização (`components/latest-update.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Latest update"` | ~11 | Heading de seção |
| `"Update"` | ~19 | Label de botão |
| `"Comment"` | ~54 | aria-label |
| `"Add reaction"` | ~60 | aria-label |

### Page Header (`components/page-header.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Favorite"` | ~82 | aria-label |
| `"More options"` | ~85 | aria-label |
| `"Copy link"` | ~27 | aria-label |
| `"Notifications"` | ~30 | aria-label |
| `"Breadcrumb"` | ~46 | aria-label do nav |

### Aba de Atividade (`app/projects/[slug]/activity/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"New comment"` | ~19 | aria-label de seção |
| `"Comment"` | ~25 | Label de botão tab |
| `"Update"` | ~31 | Label de botão tab |
| `"Leave a comment…"` | ~34 | Placeholder de textarea |
| `"Attach file"` | ~39 | aria-label |
| `"Comment"` | ~47 | Label de botão submit |
| `"React"` | ~88 | aria-label botão de reação |

### Aba de Documentação (`app/projects/[slug]/documentation/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Documentation"` | ~26 | Heading de seção |
| `"All references for..."` | ~27 | Subtítulo hardcoded |
| `"Search"` | ~40 | Label de botão |
| `"Upload"` | ~46 | Label de botão |
| `"Add link"` | ~52 | Label de botão |

### Aba de Repositórios (`app/projects/[slug]/repositories/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Repositories"` | ~37 | Heading de seção |
| `"No repositories linked"` | ~23 | Título de empty state |
| `"Connect GitHub to surface READMEs and recent pull requests in this project."` | ~25 | Descrição de empty state |
| `"Link repo"` | ~46 | Label de botão |
| `"Stars"` | ~70 | sr-only label |
| `"Open pull requests"` | ~75 | sr-only label |
| `"Default branch"` | ~80 | sr-only label |

### Aba de Arquitetura (`app/projects/[slug]/architecture/page.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `"Architecture"` | ~46 | Heading de seção |
| `"Diagrams, specifications, and structural decisions..."` | ~47 | Subtítulo hardcoded |
| `"No architecture notes yet"` | ~24 | Título de empty state |
| `"Link diagrams, RFCs and specs from Google Drive or upload them locally."` | ~26 | Descrição de empty state |
| `"Add note"` | ~34,55 | Label de botão |

### Metadados & HTML Root (`app/layout.tsx`)
| String | Linha | Tipo |
|--------|-------|------|
| `lang="en"` | ~32 | Atributo HTML `<html>` |
| `"Hub — Documentation Hub"` | ~17 | `metadata.title` |
| `"Centralized integration hub for Google Drive, GitHub, Kanbanize and local files."` | ~18 | `metadata.description` |
