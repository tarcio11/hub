# Hub Home — `/`

**Estratégia de renderização:** Server Component + client fetch (TanStack Query)
**Rota:** `src/app/page.tsx`

## Layout

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR 240px (dark, fixo)   │  CONTENT AREA (fluid)      │
│                               │  bg: color-bg-canvas        │
│  ┌─ Logo ─────────────────┐   │  padding: spacing-8         │
│  │ Team Hub               │   │                             │
│  └────────────────────────┘   │  H1 "Knowledge Hub"         │
│  ┌─ SearchBar ────────────┐   │  Subtitle "[N] seções ativas│
│  │ 🔍 Buscar...      ⌘K  │   │                             │
│  └────────────────────────┘   │  ┌──────────────────────┐  │
│                               │  │ Grid auto-fill 280px  │  │
│  ── Seções ──                 │  │ [Card] [Card] [Card]  │  │
│  ● Seção A                    │  │ [Card] [Card] [Card]  │  │
│  ● Seção B                    │  └──────────────────────┘  │
│                               │                             │
│  ── Administração ──          │                             │
│  ⚙ CMS                        │                             │
└────────────────────────────────────────────────────────────┘
```

## Zones

### Page Header

- `<h1>` "Knowledge Hub" — `text-2xl`, `weight-bold`, `color-text-primary`, `letter-spacing-tight`
- Subtitle "[N] seções ativas" — `text-base`, `color-text-secondary`
- `margin-bottom: spacing-8` (32px)

### Section Grid

- **Component:** SectionCard
- **Grid:** `grid-cols-[repeat(auto-fill,minmax(280px,1fr))]`, `gap: spacing-4` (16px)
- **Filter:** somente `Section.status === "active"`
- **Order:** `Section.displayOrder` ascendente
- **Breakpoints:**
  - ≥ 1440px: 4 colunas
  - ≥ 1280px: 3 colunas
  - ≥ 1024px: 2 colunas (mínimo suportado)

## Data Fetching

```typescript
// TanStack Query
useQuery({
  queryKey: ["sections"],
  queryFn: () => apiFetch<Section[]>("/sections"),
  staleTime: 60_000,
});
// Endpoint: GET /api/sections (retorna apenas active por padrão)
```

## Estados

| Estado    | UI                                                                                           |
| --------- | -------------------------------------------------------------------------------------------- |
| Loading   | Grid com 6 SectionCardSkeleton + skeleton do Page Header                                     |
| Empty     | EmptyState ícone `BookOpen`, título "Nenhuma seção disponível", CTA "Ir para o CMS" → `/cms` |
| Error     | ErrorState banner "Não foi possível carregar as seções" + botão "Tentar novamente"           |
| Populated | Grid de SectionCards com stagger de entrada                                                  |

## Micro-interações da Tela

- Cards entram com stagger animado: `opacity 0→1, translateY(8px)→0`, delay `index × 40ms` — `duration-normal` — `ease-out`
- Hover em card: shadow eleva + `translateY(-1px)`

## Acessibilidade

- `<main>` envolve content area; `<nav aria-label="Navegação principal">` envolve sidebar
- Grid de cards: cada card é `<a href>` com texto completo acessível
- Skip link "Pular para o conteúdo" como primeiro elemento do DOM

---

## Componente: SectionCard

**Propósito:** Card visual de seção na Hub Home. Identidade por cor.

### Anatomia

- Container (card link)
- Color bar (4px borda superior, cor do `Section.color`)
- Body: Color dot (8px) + Título + Descrição (2 linhas max)
- Footer: contagem de sub-itens + StatusBadge

### Especificação Visual

| Atributo       | Valor / Token                                                |
| -------------- | ------------------------------------------------------------ |
| Width          | `minmax(280px, 1fr)` em grid auto-fill                       |
| Min-height     | 140px                                                        |
| Background     | `color-bg-default`                                           |
| Border         | `1px solid color-border-default`                             |
| Border radius  | `radius-lg` (8px)                                            |
| Shadow default | `shadow-sm`                                                  |
| Shadow hover   | `shadow-md`                                                  |
| Color bar      | 4px top border, `Section.color`                              |
| Padding        | `spacing-5` (20px)                                           |
| Dot size       | 8px, `Section.color`, `mr spacing-2`                         |
| Título font    | `text-base` (14px), `weight-semibold`                        |
| Desc font      | `text-sm` (13px), `color-text-secondary`                     |
| Desc clamp     | 2 linhas (`line-clamp-2`)                                    |
| Footer mt      | `spacing-4`, `pt spacing-3`, `border-top color-border-muted` |
| Count font     | `text-xs` (12px), `color-text-tertiary`                      |

### Micro-interação

- **Hover:** `shadow-sm → shadow-md, translateY(-1px)` — `duration-fast` (100ms) — `ease-out`
- **Click:** `scale(0.99)` — `duration-instant` (50ms) — `ease-in`
- Múltiplos cliques rápidos: não disparar múltiplas navegações

---

## Componente: SectionCardSkeleton

Replica a estrutura do SectionCard com blocos skeleton:

- Color bar top: skeleton `4px × 100%`, border-radius 0
- Dot: skeleton `8px circle`
- Título: skeleton `140px × 14px`, `radius-sm`
- Desc linha 1: skeleton `100% × 12px`, `radius-sm`
- Desc linha 2: skeleton `60% × 12px`, `radius-sm`
- Footer: skeleton `80px × 10px`, `radius-sm`

**Quantidade padrão:** 6 cards (preenche a primeira linha de grid).
