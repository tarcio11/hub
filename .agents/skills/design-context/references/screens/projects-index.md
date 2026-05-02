# Projects Index — `/`

> **Status:** done  
> **Versão:** 2.0 (dark rewrite — Linear-exact)  
> **Componentes globais usados:** AppShell, Sidebar, PageHeader, ProjectListTable, ProjectListRow, StatusBadge, Button, EmptyState, Skeleton

## Propósito

Tela inicial do Team Hub. Lista todos os projetos em uma tabela escaneável idêntica ao `/projects/all` do Linear. O usuário vê nome, descrição, status, contagem de recursos e links em uma única linha por projeto.

## Decisão de IA

A tela usa tabela-lista (não grid de cards) porque é um hub interno consultado frequentemente — comparação lateral por linha é superior para densidade de informação e leitura rápida.

## Estrutura de Layout

```
┌─ Sidebar 240px (bg #141516) ─┬─ Content Area fluid (bg #08090A) ───────────────────────┐
│                               │  padding: 0                                              │
│                               │  ┌─ PageHeader ─────────────────────────────────────┐   │
│                               │  │  "Projetos"  [+ Novo projeto]                    │   │
│                               │  └──────────────────────────────────────────────────┘   │
│                               │  ┌─ ProjectListTable ────────────────────────────────┐  │
│                               │  │  TableHeader: Nome | Status | Recursos | Links    │  │
│                               │  │  ─────────────────────────────────────────────    │  │
│                               │  │  ProjectListRow (×N)                              │  │
│                               │  └──────────────────────────────────────────────────┘  │
└───────────────────────────────┴─────────────────────────────────────────────────────────┘
```

Grid main: `sidebar 240px / content minmax(0,1fr)` · sem max-width · sem padding lateral na content area

## Zonas / Regiões

### Zona: Page Header
- **Posição:** topo da content area
- **Background:** `--color-bg-canvas` (#08090A)
- **Padding:** `24px 32px 16px`
- **Comportamento:** estático no fluxo

Conteúdo:
```
Linha superior: "Projetos" h1 text-2xl font-semibold --color-text-primary
                + botão "+ Novo projeto" (variant: secondary, sm) float right
Linha inferior: "N projetos" text-sm --color-text-tertiary, margin-top 2px
```

### Zona: Lista de Projetos
- **Posição:** abaixo do header, full-width
- **Background:** transparente
- **Padding:** `0 32px 32px`
- **Comportamento:** scroll normal

## Componentes Específicos desta Tela

### TableHeader
```
height: 34px
padding: 0 12px
border-top: 1px solid --color-border-default
border-bottom: 1px solid --color-border-default
display: grid
grid-template-columns: minmax(320px,1fr) 130px 96px 80px
align-items: center
gap: 16px
font-size: text-xs
font-weight: font-medium
color: --color-text-tertiary (#62666D)
```

Colunas: **Nome** · **Status** · **Recursos** · **Links**

### ProjectListRow
```
height: 36px
padding: 0 12px
display: grid
grid-template-columns: minmax(320px,1fr) 130px 96px 80px
align-items: center
gap: 16px
border-bottom: 1px solid --color-border-muted
cursor: pointer
transition: background 100ms ease-out
```

| Estado  | Background                    |
|---------|-------------------------------|
| Default | transparent                   |
| Hover   | `--color-bg-surface` #1C1C1F  |

**Célula Nome:**
```
display: flex, items-center, gap-2.5
icon: 15×15px lucide, --color-text-tertiary
name: text-sm font-medium --color-text-primary
desc: text-xs --color-text-tertiary, truncate, max-w-[280px], ml-0.5
```

**Célula Status:** `<StatusBadge>` (ver global-components)

**Célula Recursos:** `text-sm --color-text-secondary, tabular-nums`

**Célula Links:** `text-sm --color-text-secondary, tabular-nums`

## Estados da Tela

### Vazio (Empty State)
```
Posição: center da content area (mt-24)
Icon: FolderOpen 36px --color-text-disabled
Title: "Nenhum projeto ainda" text-base font-semibold --color-text-primary
Desc: "Crie o primeiro projeto do hub" text-sm --color-text-secondary mt-1
CTA: Button primary "Criar projeto" mt-5
```

### Carregamento (Loading State)
```
Header: skeleton w-28 h-6 + skeleton w-48 h-6 float-right + skeleton w-16 h-4
TableHeader: skeleton 4 colunas h-4 cada
Rows (×5):
  - col nome: skeleton w-40 h-4 + skeleton w-24 h-3 gap-1
  - col status: skeleton w-20 h-5 rounded-full
  - col recursos: skeleton w-8 h-4
  - col links: skeleton w-8 h-4
```

### Populado
Lista de rows com hover interativo. Clicar em qualquer row navega para `/sections/[slug]`.

## Micro-interações
- **Page enter:** `opacity 0→1`, `150ms ease-out`
- **Row hover:** `background transparent → #1C1C1F`, `100ms ease-out`
- **Row click:** `background → #23252A` por 80ms, depois navega

## Acessibilidade
- `role="table"` na tabela, `role="row"` nas rows, `role="columnheader"` nos headers
- Tab stops: "Novo projeto" → rows (Enter navega)
- Contraste: texto primário `#F7F8F8` sobre `#08090A` = 18.4:1 ✅

## Dados e API
```
GET /api/sections
→ Section[]
→ filtra is_active: true, ordena por order ASC
```
Cache key: `['sections']`, staleTime: 60s
