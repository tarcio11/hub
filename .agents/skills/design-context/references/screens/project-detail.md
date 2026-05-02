# Project Workspace — `/sections/[slug]?tab=overview|architecture|documentation|repository|resources`

> **Status:** done  
> **Versão:** 2.0 (dark rewrite — Linear-exact + dynamic tabs)  
> **Componentes globais usados:** AppShell, Sidebar, TabBar, StatusBadge, Badge, Button, EmptyState, Skeleton, ResourceRow

## Propósito

Workspace de um projeto individual. Contexto do projeto no topo (nome, status, descrição), tabs configuráveis abaixo, e conteúdo filtrado por tab. Sistema de tabs dinâmico — as tabs são definidas por config de entidade, não hardcoded.

## Estrutura de Layout

```
┌─ Sidebar 240px ──┬─ Content Area fluid (bg #08090A) ───────────────────────────────┐
│                  │  ┌─ Breadcrumb ──────────────────────────────────────────────┐   │
│                  │  │  Projetos / Nome do Projeto                               │   │
│                  │  └───────────────────────────────────────────────────────────┘   │
│                  │  ┌─ Project Header ───────────────────────────────────────────┐  │
│                  │  │  [icon 32px]                                               │  │
│                  │  │  Nome do Projeto                   [StatusBadge] [···]     │  │
│                  │  │  Descrição curta                                           │  │
│                  │  └───────────────────────────────────────────────────────────┘  │
│                  │  ┌─ TabBar (sticky top-0) ─────────────────────────────────────┐ │
│                  │  │  Overview · Architecture · Documentation · Repository · Resources │
│                  │  └───────────────────────────────────────────────────────────┘ │
│                  │  ┌─ Tab Panel (scroll) ───────────────────────────────────────┐ │
│                  │  │  conteúdo da tab ativa                                     │ │
│                  │  └───────────────────────────────────────────────────────────┘ │
└──────────────────┴─────────────────────────────────────────────────────────────────┘
```

Content max-width: `960px` · padding: `0 32px`

## Zonas / Regiões

### Zona: Breadcrumb

- **Padding:** `20px 32px 0`
- **Comportamento:** estático

```
"Projetos" text-xs --color-text-tertiary, cursor-pointer hover:--color-text-secondary
"/"        text-xs --color-text-disabled, mx-1.5
"[Nome]"   text-xs --color-text-secondary, font-medium
```

### Zona: Project Header

- **Padding:** `16px 32px 24px`
- **Comportamento:** estático no fluxo

```
Row 1 (flex items-start gap-3):
  icon: 32×32px bg --color-bg-surface rounded-md p-1.5
        ícone Lucide 18px --color-text-secondary
  col (flex-1):
    nome: text-2xl font-semibold --color-text-primary, line-height tight
    desc: text-sm --color-text-secondary, mt-1, max-w-xl, line-clamp-2
  actions (flex gap-1.5 ml-auto):
    StatusBadge
    Button icon-only "···" (ghost sm)
```

### Zona: TabBar (Dynamic)

- **Posição:** abaixo do header
- **Comportamento:** sticky `top-0`, `z-10`, `backdrop-blur-sm`
- **Background:** `rgba(8,9,10,0.85)` + `backdrop-filter: blur(8px)` quando sticky

Ver especificação completa em `global-components.md → TabBar`.

Tabs para Projetos: `Overview · Architecture · Documentation · Repository · Resources`

### Zona: Tab Panel

- **Posição:** abaixo da TabBar
- **Padding:** `24px 32px 48px`
- **Comportamento:** scroll normal

## Tab Panels — Conteúdo

### Tab: Overview

Aggregador de highlights das outras tabs.

```
Layout: 2 colunas (gap-5)
  Coluna esquerda (flex-1): cards resumo por tab com dados preenchidos
  Coluna direita (240px): meta strip do projeto
```

**Card de tab no overview:**

```
background: --color-bg-surface (#1C1C1F)
border: 1px solid --color-border-default
border-radius: --radius-md (6px)
padding: 16px
header: text-xs font-medium --color-text-tertiary uppercase tracking-wide
items: máximo 3, ResourceRowCompact
"Ver todos" link: text-xs --color-brand-500, mt-3
```

**Meta strip:**

```
background: --color-bg-surface
border: 1px solid --color-border-default
border-radius: --radius-md
padding: 16px
linhas de metadado:
  label: text-xs --color-text-tertiary
  valor: text-sm --color-text-primary, mt-0.5
  divider: 1px solid --color-border-muted a cada item
itens: Status · Criado em · Qtd recursos · Slug
```

### Tab: Architecture / Documentation / Repository / Resources

Layout de lista simples:

```
ResourceGroup (por `group` do SubItem):
  GroupLabel: text-xs font-medium --color-text-tertiary uppercase tracking-wide, mb-2
  ResourceRow ×N
  gap entre grupos: 20px
```

**ResourceRow:**

```
height: 36px
padding: 6px 10px
border-radius: --radius-sm
display: flex, items-center, gap-2.5
cursor: pointer (se external_link) ou expandível (se document)
transition: background 100ms ease-out

icon: 15×15px --color-text-tertiary
  ExternalLink para external_link
  FileText para document

title: text-sm --color-text-primary
badge type: text-xs --color-text-tertiary, ml-auto (só se mixed content)

hover: background --color-bg-surface (#1C1C1F)
```

## Componentes Específicos desta Tela

### ResourceRowCompact (usado no Overview)

```
height: 28px
display: flex, items-center, gap-2
icon: 13×13px --color-text-tertiary
title: text-xs --color-text-secondary, truncate
```

## Estados da Tela

### Vazio (Empty State por tab)

| Tab           | Icon      | Título               | Subtítulo                     |
| ------------- | --------- | -------------------- | ----------------------------- |
| overview      | Layout    | Projeto sem conteúdo | Adicione recursos via CMS     |
| architecture  | Layers    | Sem arquitetura      | Adicione docs de arquitetura  |
| documentation | FileText  | Sem documentação     | Adicione documentação         |
| repository    | GitBranch | Sem repositórios     | Adicione links de repositório |
| resources     | Link2     | Sem recursos         | Adicione recursos             |

```
Posição: mt-16, mx-auto, text-center
Icon: 32px --color-text-disabled
Title: text-sm font-medium --color-text-secondary, mt-3
Desc: text-xs --color-text-tertiary, mt-1
CTA: Button ghost sm "Abrir CMS" mt-4
```

### Carregamento (Loading State)

```
Breadcrumb: skeleton w-48 h-3
Project header:
  icon: skeleton 32×32 rounded-md
  nome: skeleton w-64 h-7
  desc: skeleton w-96 h-4 mt-2
TabBar: 5 × skeleton w-20 h-4
Tab content: 3 × skeleton ResourceRow (w-full h-9 rounded-sm, gap-2)
```

### Populado

Header visível, tab bar sticky no scroll, conteúdo da tab ativa renderizado.

## Micro-interações

- **Page enter:** `opacity 0→1 150ms ease-out`
- **Tab switch:** `opacity 0→1 100ms ease-out` no tab panel
- **ResourceRow hover:** background fadeIn `100ms ease-out`
- **External link click:** abre em nova aba, row não navega
- **TabBar sticky:** `backdrop-filter: blur(8px)` ativa após 4px de scroll

## Acessibilidade

- `role="tablist"` na TabBar, `role="tab"` em cada Tab, `aria-selected` no ativo
- `role="tabpanel"` no panel ativo
- `aria-label="Breadcrumb"` na zona de breadcrumb
- Contraste: todos os pares text/bg passam WCAG AA

## Dados e API

```
GET /api/sections/slug/:slug
→ Section com sub_items[]
→ filtra sub_items por group para determinar tab de cada item
→ mapeamento de group→tab: ver SKILL.md semântica de produto
```

Cache key: `['section', slug]`, staleTime: 60s
