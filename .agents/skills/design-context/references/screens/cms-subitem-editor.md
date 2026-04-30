# CMS Editor de Sub-item — `/cms/sub-items/new` e `/cms/sub-items/[id]`

**Estratégia de renderização:** CSR
**Rotas:**

- `src/app/cms/sub-items/new/page.tsx` (+ query param `?sectionId=[id]`)
- `src/app/cms/sub-items/[id]/page.tsx`

## Layout

Similar ao Editor de Seção (max-width 720px). Diferença central: presença do MarkdownEditor quando `type = "document"`, que ocupa a largura total disponível.

```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR                         │  CONTENT AREA           │
│                                  │                         │
│                                  │  Breadcrumb             │
│                                  │  CMS > Sub-itens > ...  │
│                                  │  ─────────────          │
│                                  │  ┌── SubItemForm ──┐    │
│                                  │  │ Título *        │    │
│                                  │  │ Tipo *          │    │
│                                  │  │ [Condicional]   │    │
│                                  │  │ (doc: Markdown  │    │
│                                  │  │  link: URL)     │    │
│                                  │  │ Ordem           │    │
│                                  │  │ Seção pai *     │    │
│                                  │  └─────────────────┘    │
│                                  │  ─────────────          │
│                                  │  [Cancelar] [Salvar]    │
└────────────────────────────────────────────────────────────┘
```

## Zonas

### Breadcrumb

- New: "CMS → Sub-itens → Novo Sub-item"
- Edit: "CMS → Sub-itens → [título]"

### Form (SubItemForm)

- Quando `type = "document"`: MarkdownEditor com split view

### Footer

- `sticky bottom-0`, mesmo padrão do SectionForm
- Cancelar (ghost) + Salvar (primary)

## Data Fetching

```typescript
// Modo edição:
useQuery({
  queryKey: ["sub-item", id],
  queryFn: () => apiFetch(`/sub-items/${id}`),
});

// Criar: POST /api/sub-items { sectionId, title, type, content?, url? }
// Editar: PATCH /api/sub-items/:id { title?, content?, url? }
// Tipo NÃO é enviado no PATCH (imutável)
// Após sucesso: invalidateQueries(['section', sectionId]) + Toast + redirect
```

## Validação (Zod)

```typescript
{
  title:   z.string().min(2).max(120).trim().refine(v => v.trim().length > 0),
  type:    z.enum(['document', 'external_link']),
  content: z.string().optional(), // quando type=document
  url:     z.string().regex(/^https?:\/\//)  // obrigatório quando type=external_link
}
```

## Regras de Negócio

- **Tipo imutável:** em modo edição, campo "Tipo" exibido como texto readonly (não editável)
- **Conteúdo Markdown:** opcional na criação
- **URL:** obrigatória se `type = "external_link"` — validar em tempo real após blur
- **URL sem protocolo:** "Informe uma URL válida, incluindo http:// ou https://"
- **Fechar aba sem salvar:** conteúdo perdido sem aviso (sem autosave no MVP)

## Estados

| Estado         | UI                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------- |
| Type toggle    | Campo condicional troca com `opacity 0→1` crossfade — `duration-normal`                     |
| Loading (edit) | Skeleton do form. Se `type=document`: skeleton toolbar 40px + área texto 300px              |
| Salvando       | Botão Salvar com spinner; form `pointer-events-none opacity-70`                             |
| Erro validação | Campos com erro: border + label vermelho + helper text                                      |
| Erro API geral | Toast "Erro ao salvar sub-item. O conteúdo não foi perdido — tente novamente." — preservado |
| Sucesso        | Toast + redirect para `/cms/sections/[sectionId]`                                           |

## Acessibilidade

- MarkdownEditor: `aria-label="Editor de conteúdo Markdown"` na textarea interna
- Troca de tipo: `aria-live="polite"` anuncia novo campo exibido

---

## Componente: SubItemForm

**Propósito:** Formulário unificado de criação/edição de sub-item com campo condicional por tipo.

### Anatomia

- Input: Título \*
- Select: Tipo (document | external_link) \*
- **Condicional por tipo:**
  - Se `document` → MarkdownEditor: Conteúdo
  - Se `external_link` → Input: URL \*
- Input: Ordem de exibição (número)
- Select: Seção pai \*
- Footer: Cancelar + Salvar

### Especificação Visual

Idêntica ao SectionForm (`max-width 720px`, mesmos tokens de form).

### Micro-interação

- **Troca de tipo:** conteúdo condicional entra com `opacity 0→1` — `duration-normal` — `ease-out`

---

## Componente: MarkdownEditor

**Propósito:** Editor visual de Markdown com toolbar. Wrapper de `@uiw/react-md-editor`.
**Localização:** SubItemForm, quando `type = "document"`.

### Anatomia

- Toolbar (bold, italic, heading, link, code, list...)
- Editor pane (`font-mono`)
- Preview pane (split view ou tab view)

### Especificação Visual

| Atributo       | Valor / Token                             |
| -------------- | ----------------------------------------- |
| Height mínima  | 400px                                     |
| Border         | `1px solid color-border-default`          |
| Border radius  | `radius-md` (6px)                         |
| Toolbar bg     | `color-bg-subtle`                         |
| Toolbar border | `1px solid color-border-default` (bottom) |
| Toolbar height | 40px                                      |
| Editor bg      | `color-bg-default`                        |
| Editor font    | `font-mono`, `text-sm` (13px)             |
| Preview bg     | `color-bg-subtle`                         |
| Preview font   | `font-sans`, `text-base` (14px)           |
| Toolbar btn    | icon-only ghost 28px                      |
