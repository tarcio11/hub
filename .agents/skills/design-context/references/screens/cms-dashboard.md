# CMS Dashboard — `/cms`

**Estratégia de renderização:** CSR
**Rota:** `src/app/cms/page.tsx`

## Layout

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR (link CMS highlighted)     │  CONTENT AREA        │
│                                     │                      │
│                                     │  H1 "Seções"         │
│                                     │  [+ Nova Seção]      │
│                                     │  ──────────────      │
│                                     │  [SectionListItem]   │
│                                     │  [SectionListItem]   │
│                                     │  [SectionListItem]   │
└────────────────────────────────────────────────────────────┘
```

## Zones

### CMS Header

- **H1:** "Seções" — `text-2xl`, `weight-bold`
- **Descrição:** `text-sm`, `color-text-secondary`
- **Btn "Nova Seção":** Button primary com ícone `Plus`, alinhado à direita
- **Layout:** `flex justify-between items-center`, `mb spacing-6`

### Section List

- **Container:** `border color-border-default`, `radius-lg`, `overflow-hidden`
- **Componente:** SectionListItem (lista vertical)
- **Mostra:** todas as seções (active + inactive), ordenadas por `displayOrder`

## Data Fetching

```typescript
// TanStack Query
useQuery({
  queryKey: ["sections", "all"],
  queryFn: () => apiFetch("/sections?status=all"),
});
// Endpoint: GET /api/sections?status=all
```

## Ações de SectionListItem

| Ação               | Endpoint                                   | Feedback                                      |
| ------------------ | ------------------------------------------ | --------------------------------------------- |
| Editar             | Navegar para `/cms/sections/[id]`          | —                                             |
| Inativar/Reativar  | `PATCH /api/sections/:id/status`           | Toast "Seção inativada/reativada com sucesso" |
| Remover            | ConfirmDialog → `DELETE /api/sections/:id` | Toast "Seção removida com sucesso"            |
| ↑ Mover para cima  | `PUT /api/sections/reorder`                | Reordenação imediata + Toast se falhar        |
| ↓ Mover para baixo | `PUT /api/sections/reorder`                | Reordenação imediata + Toast se falhar        |

- Seção com apenas 1 item: ReorderControls desabilitados
- Seção inativa: visual diferenciado (opacidade reduzida, badge "Inativo")
- Falha na reordenação: restaurar ordem anterior + Toast de erro

## ConfirmDialog de Remoção

- Texto: "Tem certeza que deseja remover '[nome da seção]'? Esta ação é permanente."
- Botões: "Cancelar" | "Remover" (danger/red)

## Estados

| Estado    | UI                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Loading   | 3 linhas skeleton: dot 8px + 2 linhas de texto + badge                                                     |
| Empty     | EmptyState ícone `Layers`, título "Nenhuma seção criada", CTA "Criar primeira seção" → `/cms/sections/new` |
| Error     | ErrorState com retry                                                                                       |
| Populated | Lista de SectionListItem com ações hover-reveal                                                            |

## Micro-interações da Tela

- Row hover: bg `color-bg-subtle`
- Ações (Editar + ReorderControls) aparecem no hover com `opacity 0→1`
- Deleção confirmada: item sai com `opacity 1→0 + height 0` — `duration-slow` (300ms)

## Acessibilidade

- `role="list"` para a lista de seções
- Ações de cada item acessíveis por Tab
- Dialog de confirmação com focus trap

---

## Componente: SectionListItem (CMS)

**Propósito:** Item de lista de seção com ações administrativas inline.

### Anatomia

- Color dot (8px, cor da seção)
- Conteúdo central: Nome + Slug (font-mono) + Contagem de sub-itens
- StatusBadge (active/inactive)
- Ações: sempre visível: dropdown trigger; hover-reveal: Editar + ReorderControls

### Especificação Visual

| Atributo      | Valor / Token                                        |
| ------------- | ---------------------------------------------------- |
| Height        | 56px                                                 |
| Padding       | `spacing-4` H / `spacing-3` V                        |
| Border bottom | `1px solid color-border-muted`                       |
| Background    | `color-bg-default`                                   |
| Hover bg      | `color-bg-subtle`                                    |
| Dot size      | 8px, `radius-full`, `mr spacing-3`                   |
| Nome font     | `text-base` (14px), `weight-medium`                  |
| Slug font     | `font-mono`, `text-xs` (12px), `color-text-tertiary` |
| Count font    | `text-xs` (12px), `color-text-secondary`             |

### Micro-interação

- **Ações hover-reveal:** `opacity 0→1` — `duration-fast`
- **Row hover:** bg — `duration-fast` — `ease-in-out`

---

## Componente: ReorderControls

**Propósito:** Botões compactos ↑↓ para reordenar itens de lista.
**Localização:** SectionListItem (CMS), SubItemListItemCms.

### Anatomia

- Botão ↑ (ChevronUp, icon-only ghost xs)
- Botão ↓ (ChevronDown, icon-only ghost xs)

### Especificação Visual

| Atributo      | Valor / Token       |
| ------------- | ------------------- |
| Btn size      | 24px × 24px         |
| Border radius | `radius-sm` (4px)   |
| Ícone         | 14px                |
| Gap entre     | `spacing-0.5` (2px) |
| Btn default   | ghost transparent   |
| Btn hover     | `color-bg-subtle`   |
| Btn disabled  | `opacity: 0.3`      |

**Regra de disabled:** primeiro item → ↑ disabled; último item → ↓ disabled.
