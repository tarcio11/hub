# Seção Interna — `/sections/[slug]`

**Estratégia de renderização:** Server Component + client fetch (TanStack Query)
**Rota:** `src/app/sections/[slug]/page.tsx`

## Layout

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR (seção atual highlighted)    │  CONTENT AREA       │
│                                       │                     │
│  ● Seção A  ← active                  │  Breadcrumb         │
│  ● Seção B                            │  Hub > Seção A      │
│  ● Seção C                            │  ─────────────      │
│                                       │  ● Seção A  [active]│
│                                       │  Descrição da seção │
│                                       │  ─────────────      │
│                                       │  [▶ Sub-item 1  ]   │
│                                       │  [▶ Sub-item 2  ]   │
│                                       │  [▼ Sub-item 3  ]   │
│                                       │    [conteúdo...]    │
└────────────────────────────────────────────────────────────┘
```

## Zones

### Breadcrumb

- `<nav aria-label="breadcrumb">` — links "Hub → [Nome da Seção]"
- Font: `text-sm`, `color-text-secondary`
- `margin-bottom: spacing-4` (16px)

### Section Header

- Color dot 10px + H1 (`text-2xl bold`) + StatusBadge (`active`/`inactive`)
- Descrição: `text-base`, `color-text-secondary`
- `margin-bottom: spacing-8` (32px)

### Sub-items List

- **Componente:** SubItemAccordion (lista vertical)
- **Gap:** `spacing-2` (8px) entre itens
- **Ordem:** `SubItem.displayOrder` ascendente
- **Todos fechados** por padrão ao carregar

## Data Fetching

```typescript
// TanStack Query
useQuery({
  queryKey: ["section", slug],
  queryFn: () => apiFetch<SectionWithSubItems>(`/sections/slug/${slug}`),
});
// Endpoint: GET /api/sections/slug/:slug
```

## Estados

| Estado    | UI                                                                                         |
| --------- | ------------------------------------------------------------------------------------------ |
| Loading   | Section Header skeleton (dot 10px + bloco `160px × 24px`) + 4 SubItemSkeleton              |
| Empty     | EmptyState ícone `FileText`, título "Nenhum conteúdo ainda", CTA "Gerenciar no CMS"        |
| Error 404 | Redirecionar para página 404 (`notFound()`)                                                |
| Error API | ErrorState banner "Seção não encontrada ou erro ao carregar" + botão "Voltar ao Hub" → `/` |
| Populated | Lista de accordions fechados, clique expande com animação height                           |

## Micro-interações da Tela

- Accordion expand: `grid-rows 0fr→1fr` + chevron rotate `0→90deg`
- SubItemLink hover: `translateX(2px)` no ícone ExternalLink
- Breadcrumb links: `color-text-secondary → color-text-brand` no hover

## Acessibilidade

- Cada SubItemAccordion usa `<button aria-expanded="true/false">` no header
- `aria-controls` aponta para o `id` do body do accordion
- Tab → foca header; Enter/Space → toggle
- `<h1>` é o nome da seção; sub-itens usam `<h2>`

---

## Componente: SubItemAccordion

**Propósito:** Item de sub-conteúdo expansível. Título sempre visível.

### Anatomia

- **Header (trigger):** Ícone de tipo (FileText ou ExternalLink, 16px) + Título + Chevron
- **Body:** SubItemDocument ou SubItemLink

### Especificação Visual

| Atributo       | Valor / Token                               |
| -------------- | ------------------------------------------- |
| Header height  | 44px                                        |
| Header padding | `spacing-4` H / `spacing-3` V               |
| Header bg      | `color-bg-default`                          |
| Header radius  | `radius-lg` (8px) quando fechado            |
| Border         | `1px solid color-border-default`            |
| Título font    | `text-base` (14px), `weight-medium`         |
| Ícone tipo     | 16px, `color-text-tertiary`, `mr spacing-3` |
| Chevron        | 16px, `color-text-tertiary`                 |
| Body bg        | `color-bg-subtle`                           |
| Body padding   | `spacing-5` (20px)                          |
| Body radius    | `0 0 radius-lg radius-lg`                   |
| Body border    | `0 1px 1px 1px color-border-default`        |

### Estados

| Estado | Header bg          | Border                 |
| ------ | ------------------ | ---------------------- |
| Closed | `color-bg-default` | `color-border-default` |
| Hover  | `color-bg-subtle`  | `color-border-strong`  |
| Open   | `color-bg-subtle`  | `color-border-focus`   |

### Micro-interação

- **Body expand:** CSS Grid rows `grid-rows: 0fr → 1fr` — `duration-normal` (200ms) — `ease-spring`
- **Chevron:** `rotate 0→90deg` — `duration-normal` — `ease-spring`

---

## Componente: SubItemDocument

**Propósito:** Conteúdo Markdown renderizado. Usa `react-markdown + rehype-sanitize`.
**Tipo:** `SubItem.type === "document"`

### Estilos de Markdown

| Elemento    | Especificação                                                             |
| ----------- | ------------------------------------------------------------------------- |
| h1          | `text-2xl`, `weight-bold`, `color-text-primary`, `mt-6 mb-4`              |
| h2          | `text-xl`, `weight-semibold`, `color-text-primary`, `mt-5 mb-3`           |
| h3          | `text-lg`, `weight-semibold`, `color-text-primary`, `mt-4 mb-2`           |
| p           | `text-base`, `color-text-primary`, `mb-3`, `line-height: 1.7`             |
| a           | `color-text-brand`, underline, hover `color-brand-600`                    |
| code inline | `font-mono`, `text-sm`, bg `color-bg-muted`, `px-1.5 py-0.5`, `radius-xs` |
| code block  | `font-mono`, `text-sm`, bg `#1E1E2E`, color `#CDD6F4`, `p-4`, `radius-md` |
| ul/ol       | `pl-5 mb-3`, `gap spacing-1`                                              |
| blockquote  | border-left 4px `color-brand-300`, `pl-4`, `color-text-secondary`, italic |
| table       | `w-full`, border-collapse, border `color-border-default`                  |
| img         | `max-w-full`, `radius-md`, `my-4`                                         |

**Sem conteúdo (`content === null`):** exibir "Conteúdo ainda não disponível."

---

## Componente: SubItemLink

**Propósito:** Item de link externo. `SubItem.type === "external_link"`.

### Especificação Visual

| Atributo      | Valor / Token                                           |
| ------------- | ------------------------------------------------------- |
| Padding       | `spacing-3` (12px) todos os lados                       |
| Background    | `color-bg-default`                                      |
| Border        | `1px solid color-border-default`                        |
| Border radius | `radius-md` (6px)                                       |
| Ícone         | ExternalLink 16px, `color-text-brand`, `mr spacing-2`   |
| Texto         | `text-base` (14px), `weight-medium`, `color-text-brand` |
| Hover bg      | `color-brand-50`                                        |
| Hover border  | `color-brand-200`                                       |
| Target/rel    | `target="_blank" rel="noopener noreferrer"`             |

### Micro-interação

- **Hover:** bg + border mudam — `duration-fast` (100ms) — `ease-in-out`
- **Ícone hover:** `translateX(2px)` — `duration-fast` — `ease-out`

---

## Componente: SubItemSkeleton

Replica o header do SubItemAccordion:

- Ícone tipo: skeleton `16px circle`
- Título: skeleton `200px × 14px`, `radius-sm`
- Chevron: skeleton `16px × 16px`, `radius-sm`

**Quantidade padrão:** 4 skeletons.
