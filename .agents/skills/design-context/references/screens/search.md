# Busca — `/search`

**Estratégia de renderização:** CSR (TanStack Query + debounce)
**Rota:** `src/app/search/page.tsx`

## Layout

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR (SearchBar preenchida)      │  CONTENT AREA        │
│                                      │                      │
│  🔍 "react hooks"                    │  H1 Resultados para  │
│                                      │  "react hooks" (N)   │
│                                      │  ───────────────     │
│                                      │  [Tudo][Docs][Links] │
│                                      │  ───────────────     │
│                                      │  [Result 1          ]│
│                                      │  [Result 2          ]│
│                                      │  [Result 3          ]│
└────────────────────────────────────────────────────────────┘
```

## Zones

### Search Header

- **H1:** "Resultados para: '[query]'" — `text-xl`, `weight-semibold`
- **Contagem:** `text-sm`, `color-text-secondary` — "N resultado(s) encontrado(s)"
- **Margin-bottom:** `spacing-6` (24px)

### Filtros Rápidos

- Tags interativas: "Tudo", "Documentos", "Links", por seção
- **Selecionado:** bg `color-brand-100`, border `color-brand-200`, texto `color-text-brand`
- **Não selecionado:** Tag padrão (veja Tag em global-components.md)
- **Margin-bottom:** `spacing-4` (16px)

### Results List

- **Componente:** SearchResultItem (lista vertical)
- **Container:** `border color-border-default`, `radius-lg`, `overflow-hidden`
- **Separação:** bordas entre items (sem gap externo)

## Data Fetching

```typescript
// TanStack Query
useQuery({
  queryKey: ["search", q],
  queryFn: () => apiFetch(`/search?q=${encodeURIComponent(q)}`),
  enabled: q.length >= 2,
});
// Debounce 300ms no input antes de disparar
// Endpoint: GET /api/search?q=termo
```

## Fluxo de Busca

1. Usuário digita na SearchBar (disponível em todas as páginas via sidebar)
2. Com ≥ 2 caracteres → debounce 300ms → dispara busca
3. Com < 2 caracteres → exibir dica "Digite ao menos 2 caracteres para buscar" (sem disparar)
4. Durante busca: loading spinner inline na SearchBar
5. Resultados: navega para `/search?q=termo`

## Comportamento SearchResultItem

| Tipo                       | Ação ao clicar                                            |
| -------------------------- | --------------------------------------------------------- |
| `section`                  | Navegar para `/sections/[sectionSlug]`                    |
| `sub_item (document)`      | Navegar para `/sections/[sectionSlug]` + scroll ao anchor |
| `sub_item (external_link)` | Abrir URL em nova aba                                     |

- Snippet: trecho de ~200 chars onde o termo aparece, com o termo em negrito
- Item removido entre busca e clique: redirecionar para página 404

## Estados

| Estado    | UI                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Loading   | 4 SearchResultItem skeleton (ícone 16px + 2 linhas `text-sm`)                                                                |
| Empty     | EmptyState ícone `Search`, título "Nenhum resultado encontrado", desc "Tente palavras diferentes ou verifique a ortografia." |
| Error     | ErrorState banner com botão retry                                                                                            |
| Populated | Lista de SearchResultItems com highlight + stagger de entrada                                                                |

## Micro-interações da Tela

- Resultados entram com fade stagger — `duration-fast` por item, delay `index × 30ms`
- Item hover: bg `color-bg-subtle` — `duration-instant`
- Highlight: `background: color-brand-100` no `<mark>` (sem animação)

## Comportamento da SearchBar

- Campo NÃO é limpo ao navegar para resultado — permite refinamento
- Ao apagar o termo: limpa resultados e volta ao estado neutro
- Caracteres especiais (`<`, `>`, `#`, `/`, `?`): sanitizados no frontend antes de enviar

## Acessibilidade

- `<h1>` com a query exata incluída
- `role="list"` na lista de resultados
- Cada item é `<a>` com texto completo para screen readers
- `aria-live="polite"` no container de resultados

---

## Componente: SearchResultItem

**Propósito:** Item de resultado de busca com contexto visual rico.

### Anatomia

- Container (link para a página)
- Ícone tipo (16px — FileText ou ExternalLink)
- Conteúdo: Título (com highlight) + Snippet (2 linhas, com highlight)
- Badge da seção (cor identificadora)
- Badge de tipo (neutral)

### Especificação Visual

| Atributo       | Valor / Token                              |
| -------------- | ------------------------------------------ |
| Padding        | `spacing-3` H / `spacing-3` V              |
| Border radius  | `radius-md` (6px)                          |
| Gap ícone      | `spacing-3` (12px)                         |
| Ícone          | 16px, `color-text-secondary`               |
| Título font    | `text-base` (14px), `weight-medium`        |
| Snippet font   | `text-sm` (13px), `color-text-secondary`   |
| Snippet clamp  | 2 linhas (`line-clamp-2`)                  |
| Highlight bg   | `color-brand-100`                          |
| Highlight text | `color-brand-700`                          |
| Badge seção    | StatusBadge `brand`, cor da seção como dot |
| Hover bg       | `color-bg-subtle`                          |
| Border bottom  | `1px solid color-border-muted`             |
