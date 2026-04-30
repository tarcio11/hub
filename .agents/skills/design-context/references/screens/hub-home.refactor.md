# Hub Home — `/` (Refactor v2)

> **Status:** 🔄 refactor
> **Versão:** 2.0
> **Componentes globais usados:** Sidebar, SearchBar, NavLink, SectionCard (redesenhado), Skeleton, EmptyState, ErrorState, Badge

## Propósito

Catálogo central de todas as seções/produtos do Team Hub. O usuário vê uma visão geral organizada de todo o conhecimento disponível, com identidade visual por item, e navega para a seção de seu interesse com um único clique.

## Por que esta tela mudou em relação à v1

A v1 tratava os cards como containers genéricos sem identidade visual forte. O novo modelo:
1. Cada card comunica claramente sua identidade (cor, nome, descrição, contagem de itens)
2. A barra de cor no topo transforma o acento de dado técnico em elemento visual ativo
3. A linha de stats (docs · links) comunica a riqueza do conteúdo sem abrir a seção

---

## Estrutura de Layout

```
┌──────────────────────────────────────────────────────────────┐
│  SIDEBAR 240px (dark, fixo)    │  CONTENT AREA (fluid)       │
│                                │  bg: --color-bg-canvas      │
│  ┌─ Logo ──────────────────┐   │  padding: spacing-8 (32px)  │
│  │  Team Hub               │   │  max-width: none            │
│  └─────────────────────────┘   │                             │
│  ┌─ SearchBar ─────────────┐   │  ┌── PAGE HEADER ─────────┐ │
│  │  🔍 Buscar...      ⌘K  │   │  │ H1 "Knowledge Hub"     │ │
│  └─────────────────────────┘   │  │ Subtitle "[N] seções"  │ │
│                                │  └────────────────────────┘ │
│  ── Seções ──                  │                             │
│  ● Seção A                     │  ┌── SECTION GRID ────────┐ │
│  ● Seção B                     │  │ [Card] [Card] [Card]   │ │
│  ● Seção C                     │  │ [Card] [Card] [Card]   │ │
│                                │  └────────────────────────┘ │
│  ── Administração ──            │                             │
│  ⚙ CMS                         │                             │
└────────────────────────────────────────────────────────────────┘
```

**Grid:** `grid-cols-[repeat(auto-fill,minmax(300px,1fr))]`, `gap: spacing-4` (16px)

**Breakpoints:**
- ≥ 1440px: 4 colunas
- ≥ 1280px: 3 colunas
- ≥ 1024px: 2 colunas
- < 1024px: não suportado (produto interno)

---

## Hierarquia Visual

1. **Nome da Seção** (maior elemento textual) — ponto de entrada principal
2. **Barra de cor** (accent bar topo do card) — identidade visual imediata
3. **Descrição** — contexto rápido, 2 linhas max
4. **Stats line** (docs · links) — densidade de conteúdo disponível

---

## Zona: Page Header

- `<h1>` "Knowledge Hub" — `text-2xl`, `weight-bold`, `color-text-primary`, `letter-spacing-tight`
- Subtitle "[N] seções ativas" — `text-base`, `color-text-secondary`
- `margin-bottom: spacing-8` (32px)

---

## Zona: Section Grid

**Componente:** `SectionCard` (redesenhado — ver spec abaixo)
**Filter:** `Section.status === "active"`
**Order:** `Section.displayOrder` ascendente
**Cursor:** `pointer` — card inteiro é clicável (navega para `/sections/[slug]`)

---

## Componente: SectionCard (v2)

### Anatomia

```
┌─────────────────────────────────────────┐
│ ░░░░░░░░░ ACCENT BAR 4px ░░░░░░░░░░░░░ │  ← Section.color (border-top com radius)
│                                         │
│  ● Nome da Seção              [active]  │  ← dot 8px + title semibold + badge
│                                         │
│  Descrição breve da seção em até        │  ← text-sm, color-text-secondary
│  duas linhas com ellipsis...            │
│                                         │
│  ─────────────────────────────────────  │  ← divider color-border-muted
│                                         │
│  📄 3 docs  ·  🔗 5 links               │  ← stats, text-xs, color-text-tertiary
└─────────────────────────────────────────┘
```

### Especificação Visual

| Atributo | Valor / Token |
|----------|---------------|
| Min-width | 300px (grid auto-fill) |
| Background | `--color-bg-default` |
| Border | `1px solid --color-border-default` |
| Border radius | `radius-lg` (8px) |
| Padding | `spacing-5` (20px) — exceto no topo |
| Shadow | `shadow-xs` |
| Accent bar | `4px solid Section.color`, `border-radius: radius-lg radius-lg 0 0` |
| Nome fonte | `text-base` (14px), `weight-semibold`, `color-text-primary` |
| Descrição fonte | `text-sm` (13px), `color-text-secondary`, 2 linhas max, `overflow-hidden` |
| Stats fonte | `text-xs` (12px), `color-text-tertiary` |
| Color dot | 8px, `background: Section.color`, `border-radius: radius-full`, `flex-shrink: 0` |

### Estados

| Estado | Background | Border | Shadow | Transform |
|--------|-----------|--------|--------|-----------|
| Default | `--color-bg-default` | `--color-border-default` | `shadow-xs` | none |
| Hover | `--color-bg-subtle` | `--color-border-strong` | `shadow-md` | `translateY(-2px)` |
| Active/Press | `--color-bg-muted` | `--color-border-strong` | `shadow-xs` | `scale(0.99)` |

Focus ring: `outline 2px solid --color-border-focus`, `outline-offset 2px`

### Micro-interação

- **Transition:** `all`, `duration-fast` (100ms), `ease-out`
- **Hover:** card levita 2px + sombra aumenta
- **Click/Press:** `scale(0.99)` + sombra diminui para feedback tátil
- **Enter (mount):** stagger de entrada via `animation-delay: N * 50ms`, fade-in + `translateY(8px → 0)`, `duration-slow` (300ms), `ease-out`

### Badge Status

- `active`: background `--color-success-bg`, text `--color-success-text`, `"ativo"`
- `inactive`: background `--color-bg-muted`, text `--color-text-disabled`, `"inativo"`

---

## Componente: SectionCardSkeleton (v2)

Mantém o mesmo layout do card, com blocos de skeleton nos lugares dos elementos:

```
┌──────────────────────────────────────────┐
│ ░░░░░ SKELETON BAR 4px (gray muted) ░░░ │
│                                          │
│  ░░░░░░░░░░░░░░  ░░░░░                  │  ← dot + title skeleton
│                                          │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░            │  ← desc line 1
│  ░░░░░░░░░░░░░░░░░░                     │  ← desc line 2
│                                          │
│  ────────────────────────────────────── │
│                                          │
│  ░░░░░░░░  ░░░░░░░░░                    │  ← stats skeleton
└──────────────────────────────────────────┘
```

- **Animation:** `animate-pulse`, `background: --color-bg-muted`
- **Count:** renderizar 6 skeleton cards (quantidade esperada)

---

## Estados da Tela

### Vazio (Empty State)

- **Ícone:** `Layers` (Lucide), 48px, `--color-text-tertiary`
- **Título:** "Nenhuma seção disponível", `text-xl`, `weight-semibold`, `--color-text-primary`
- **Subtítulo:** "Comece criando sua primeira seção no CMS.", `text-base`, `--color-text-secondary`
- **CTA:** Button secondary "Ir para o CMS" → `/cms`
- **Posição:** centrado verticalmente e horizontalmente na content area, `gap: spacing-3` entre elementos

### Carregamento (Loading State)

- Renderizar `SectionCardSkeleton` × 6 no grid
- `Page Header` renderiza normalmente (H1 + subtitle com N=0 ou skeleton de texto)

### Erro

- **Banner:** `ErrorState` no topo da content area
- Ícone `AlertCircle` 20px, background `--color-error-bg`, text `--color-error-text`, border `--color-error-border`
- Texto: "Não foi possível carregar as seções. Tente novamente."
- Botão: "Tentar novamente" → `queryClient.invalidateQueries(["sections"])`

### Populado

- Grid de cards com stagger de entrada (50ms entre cada card)
- Sidebar mostra os nomes das seções como NavLinks

---

## Micro-interações da Tela

- **Page enter:** content area fade-in `opacity: 0→1`, `duration-normal` (200ms), `ease-out`
- **Card grid stagger:** cada card entra com `delay: index * 50ms`, `translateY(8px→0) + opacity(0→1)`, `duration-slow` (300ms)
- **Sidebar NavLinks:** highlight suave no item correspondente à seção ao hover

---

## Acessibilidade

- **Landmark:** `<main>` envolve a content area
- **H1** único na página
- **SectionCard:** `<a href="/sections/[slug]">` com `aria-label="Acessar seção [nome]"`
- **Ordem de foco:** Sidebar → SearchBar → Cards (ordem de leitura natural)
- **Contraste:** `--color-text-primary` sobre `--color-bg-default` = 14.6:1 ✅ WCAG AAA
- **Motion:** respeitar `prefers-reduced-motion` (desabilitar stagger e translateY)

---

## Dados e API

```typescript
// TanStack Query
useQuery({
  queryKey: ["sections"],
  queryFn: () => apiFetch<Section[]>("/sections"),
  staleTime: 60_000,
});
// Endpoint: GET /api/sections (retorna apenas active por padrão)
// Response: Section[] onde Section inclui displayOrder, color, status, nome, descrição
```

**Contagem de sub-items (docs · links):** se o backend não retornar `_count`, o card omite a stats line. Idealmente GET /api/sections inclui `subItemsCount: { documents: number, links: number }`.
