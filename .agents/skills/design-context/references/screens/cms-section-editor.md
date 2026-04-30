# CMS Editor de Seção — `/cms/sections/new` e `/cms/sections/[id]`

**Estratégia de renderização:** CSR
**Rotas:**

- `src/app/cms/sections/new/page.tsx`
- `src/app/cms/sections/[id]/page.tsx`

## Layout

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR                            │  CONTENT AREA        │
│                                     │                      │
│                                     │  Breadcrumb          │
│                                     │  CMS > Seções > Nome │
│                                     │  ──────────────      │
│                                     │  ┌── SectionForm ──┐ │
│                                     │  │ Nome *          │ │
│                                     │  │ Slug            │ │
│                                     │  │ Cor *           │ │
│                                     │  │ Descrição       │ │
│                                     │  │ Status          │ │
│                                     │  │ Ordem           │ │
│                                     │  └─────────────────┘ │
│                                     │  ── Sub-itens ──      │
│                                     │  [SubItemListItemCms] │
│                                     │  ──────────────      │
│                                     │  [Cancelar] [Salvar] │
└────────────────────────────────────────────────────────────┘
```

## Zonas

### Breadcrumb

- New: "CMS → Seções → Nova Seção"
- Edit: "CMS → Seções → [nome da seção]"

### Form (SectionForm)

- `max-width: 720px`, centralizado

### Sub-items (somente modo edição)

- Título "Sub-itens" + botão "Adicionar" → `/cms/sub-items/new?sectionId=[id]`
- Lista de SubItemListItemCms com ReorderControls

### Footer de Ações

- `sticky bottom-0`, `border-top color-border-muted`, `bg color-bg-default/80 backdrop-blur-sm`
- Botões: Cancelar (ghost) + Salvar (primary)

## Data Fetching

```typescript
// Modo edição:
useQuery({
  queryKey: ["section", id],
  queryFn: () => apiFetch(`/sections/${id}`),
});

// Criar: POST /api/sections { name, color, description }
// Editar: PATCH /api/sections/:id { name, color, description, status, displayOrder }
// Após sucesso: invalidateQueries(['sections']) + Toast + redirect /cms
```

## Validação (Zod)

```typescript
{
  name:        z.string().min(2).max(60).trim().refine(v => v.trim().length > 0),
  color:       z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  description: z.string().max(255).optional(),
  status:      z.enum(['active', 'inactive']),
  displayOrder: z.number().int().min(0),
}
```

## Ações em Sub-itens (modo edição)

| Ação          | Comportamento                                                        |
| ------------- | -------------------------------------------------------------------- |
| Editar        | Navegar para `/cms/sub-items/[subItemId]`                            |
| Remover       | ConfirmDialog → `DELETE /api/sub-items/:id` → Toast + atualiza lista |
| ↑/↓ Reordenar | `PUT /api/sub-items/reorder` → feedback imediato                     |

ConfirmDialog de remoção: "Tem certeza que deseja remover o sub-item '[título]'? Esta ação é permanente." — Cancelar | Remover (danger)

## Estados

| Estado         | UI                                                                           |
| -------------- | ---------------------------------------------------------------------------- |
| Loading (edit) | 5 campos skeleton empilhados com alturas realistas                           |
| Salvando       | Botão Salvar com spinner 16px; form `pointer-events-none opacity-70`         |
| Erro validação | Border `color-error-border` + label `color-error-text` + helper text de erro |
| Erro API 409   | Inline no campo nome: "Já existe uma seção com esse nome."                   |
| Erro API geral | Toast "Erro ao salvar seção. Tente novamente." — formulário preservado       |
| Sucesso        | Toast "Seção salva com sucesso" + redirect `/cms` após 500ms                 |

## Acessibilidade

- `<form aria-label="Formulário de seção">`
- Cada campo com `<label htmlFor>` associado
- Erros: `aria-describedby` → id do helper text
- Após submit inválido: foco vai para o primeiro campo com erro

---

## Componente: SectionForm

**Propósito:** Formulário unificado de criação/edição de seção.

### Anatomia

- Input: Nome \*
- Input: Slug (auto-gerado a partir do nome, editável)
- ColorPicker: Cor identificadora \*
- Textarea: Descrição
- Select: Status (active / inactive)
- Input: Ordem de exibição (número)
- [somente edição] Lista de SubItemListItemCms + botão "Adicionar Sub-item"
- Footer: Cancelar (ghost) + Salvar (primary)

### Especificação Visual

| Atributo       | Valor / Token                                    |
| -------------- | ------------------------------------------------ |
| Form max-w     | 720px                                            |
| Form bg        | `color-bg-default`                               |
| Form border    | `1px solid color-border-default`                 |
| Form radius    | `radius-lg` (8px)                                |
| Form padding   | `spacing-6` (24px)                               |
| Field gap      | `spacing-5` (20px)                               |
| Section gap    | `spacing-8` (32px)                               |
| Footer padding | `spacing-4` top, `border-top color-border-muted` |

---

## Componente: ColorPicker

**Propósito:** Seleção de cor identificadora para seções.

### Anatomia

- Label
- Grid de swatches (paleta predefinida)
- Input hex manual
- Swatch selecionado exibe checkmark overlay

### Especificação Visual

| Atributo      | Valor / Token                          |
| ------------- | -------------------------------------- |
| Grid colunas  | 10 swatches por linha                  |
| Swatch size   | 24px × 24px                            |
| Swatch radius | `radius-sm` (4px)                      |
| Swatch gap    | `spacing-1.5` (6px)                    |
| Swatch select | ring 2px white + ring-offset 1px brand |
| Checkmark     | Check 12px, white                      |
| Input hex     | Input sm, width 96px, `font-mono`      |

**Paleta predefinida (16 cores):**
`#EF4444`, `#F97316`, `#EAB308`, `#22C55E`, `#10B981`, `#14B8A6`, `#06B6D4`, `#3B82F6`, `#6366F1`, `#8B5CF6`, `#A855F7`, `#EC4899`, `#F43F5E`, `#64748B`, `#6B7280`, `#374151`

---

## Componente: SubItemListItemCms

**Propósito:** Item de sub-item dentro do editor de seção no CMS.
**Localização:** SectionForm (modo edição).

### Anatomia

- Ícone tipo (FileText / ExternalLink, 14px)
- Título
- Badge de tipo (document / external_link)
- ReorderControls (↑↓)
- Ações (Editar, Deletar)

### Especificação Visual

| Atributo      | Valor / Token                     |
| ------------- | --------------------------------- |
| Height        | 40px                              |
| Padding       | `spacing-3` H / `spacing-2` V     |
| Border        | `1px solid color-border-muted`    |
| Border radius | `radius-md` (6px)                 |
| Background    | `color-bg-subtle`                 |
| Margin-b      | `spacing-1.5` (6px)               |
| Título font   | `text-sm` (13px), `weight-medium` |
| Ícone tipo    | 14px, `color-text-secondary`      |
| Hover bg      | `color-bg-default`                |
