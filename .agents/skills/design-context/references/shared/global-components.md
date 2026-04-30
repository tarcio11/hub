# Componentes Globais — Team Hub

## Sidebar

**Propósito:** Navegação principal da aplicação. Chrome persistente de tema escuro.
**Presente em:** Todas as telas exceto 404.

### Anatomia

- Container (240px fixo, dark, full height)
- Logo / Header (topo, 56px)
- SearchBar (abaixo do logo)
- NavSection principal (lista de NavLinks com acordeão de sub-itens, scroll interno)
- NavSection inferior (links utilitários, link CMS)

### Especificação Visual

| Atributo     | Valor / Token                              |
| ------------ | ------------------------------------------ |
| Width        | 240px fixo                                 |
| Height       | 100vh                                      |
| Background   | `--color-sidebar-bg` (`#1D1E2B`)           |
| Border right | `1px solid color-sidebar-border`           |
| Padding H    | `spacing-3` (12px)                         |
| Logo height  | 56px, `padding spacing-3`                  |
| Logo font    | `text-lg` (16px), `weight-bold`            |
| Logo color   | `color-sidebar-text-primary`               |
| Overflow     | scroll apenas no NavSection principal      |
| Scrollbar    | width 4px, thumb `color-sidebar-bg-active` |

### Implementação

```tsx
<aside
  className="sidebar-dark w-60 shrink-0 h-screen flex flex-col"
  style={{ colorScheme: "dark" }}
>
  {/* Filhos usam as variáveis --color-sidebar-* */}
</aside>
```

---

## SearchBar

**Propósito:** Campo de busca global integrado na sidebar com dropdown de resultados inline.
**Localização:** Sidebar, abaixo do logo.

### Anatomia

- Container input (dark style)
- Ícone Search leading (16px)
- Input text
- Badge de atalho de teclado "⌘K" (trailing, apenas quando vazio)
- Dropdown de resultados (portal, ao digitar)

### Especificação Visual

| Atributo        | Valor / Token                                                      |
| --------------- | ------------------------------------------------------------------ |
| Height          | 32px                                                               |
| Background      | `rgba(255,255,255,0.06)`                                           |
| Border          | `1px solid color-sidebar-border`                                   |
| Border radius   | `radius-md` (6px)                                                  |
| Padding H       | `spacing-3` (12px)                                                 |
| Ícone color     | `color-sidebar-text-muted`                                         |
| Texto color     | `color-sidebar-text-primary`                                       |
| Placeholder     | `color-sidebar-text-muted`, "Buscar..."                            |
| Focus border    | `rgba(255,255,255,0.20)`                                           |
| Focus bg        | `rgba(255,255,255,0.10)`                                           |
| Kbd badge       | `text-xs`, bg `rgba(255,255,255,0.08)`, `radius-xs`, `px-1 py-0.5` |
| Dropdown bg     | `color-bg-elevated`                                                |
| Dropdown shadow | `shadow-xl`                                                        |
| Dropdown radius | `radius-lg` (8px)                                                  |
| Dropdown width  | 360px                                                              |
| Dropdown z      | 60                                                                 |

### Micro-interação

- **Focus:** border e bg iluminam, kbd badge desaparece com `opacity 1→0`
- **Dropdown enter:** `opacity 0→1, translateY(-4px)→0` — `duration-normal` — `ease-out`

---

## NavLink

**Propósito:** Item de navegação na sidebar. Indica seção ativa.
**Localização:** Sidebar — lista de seções e links de suporte.

### Anatomia

- Container (link clicável, full-width)
- Color dot (6px, cor hex da Section)
- Label (nome da seção)
- Chevron (sub-itens — rotaciona ao expandir)
- Badge de contagem (opcional)

### Especificação Visual

| Atributo      | Valor / Token                          |
| ------------- | -------------------------------------- |
| Height        | 32px                                   |
| Border radius | `radius-md` (6px)                      |
| Padding H     | `spacing-3` (12px)                     |
| Dot size      | 6px × 6px, `radius-full`               |
| Dot margin-r  | `spacing-2` (8px)                      |
| Label font    | `text-sm` (13px), `weight-medium`      |
| Label color   | `color-sidebar-text-secondary`         |
| Chevron       | 14px, `color-sidebar-text-muted`       |
| Badge         | `text-xs`, bg `rgba(255,255,255,0.08)` |

### Estados

| Estado  | Background                | Label color                    |
| ------- | ------------------------- | ------------------------------ |
| Default | transparent               | `color-sidebar-text-secondary` |
| Hover   | `color-sidebar-bg-hover`  | `color-sidebar-text-primary`   |
| Active  | `color-sidebar-bg-active` | `color-sidebar-text-primary`   |
| Focus   | `color-sidebar-bg-hover`  | `color-sidebar-text-primary`   |

### Micro-interação

- **Hover bg:** — `duration-fast` (100ms) — `ease-in-out`
- **Chevron expand:** `rotate 0→90deg` — `duration-normal` — `ease-spring`
- **Sub-itens accordion:** CSS Grid rows trick `grid-rows: 0fr → 1fr` — `duration-normal` — `ease-out`

---

## Button

**Propósito:** Ação primária e secundária do sistema.
**Localização:** Formulários, toolbars, empty states, confirmações de modal, ações do CMS.

### Especificação Visual

| Atributo      | Valor / Token                                  |
| ------------- | ---------------------------------------------- |
| Height        | 28px (sm) / 32px (default) / 40px (lg)         |
| Padding H     | `spacing-3` (12px)                             |
| Padding V     | `spacing-2` (8px)                              |
| Border radius | `radius-md` (6px)                              |
| Fonte         | `font-sans`, `text-sm` (13px), `weight-medium` |
| Gap ícone     | `spacing-1.5` (6px)                            |
| Ícone size    | 16px                                           |

### Estados (Primary)

| Estado   | Background        | Border      | Texto                 | Sombra      | Transform   |
| -------- | ----------------- | ----------- | --------------------- | ----------- | ----------- |
| Default  | `color-brand-500` | transparent | `color-text-inverse`  | `shadow-sm` | none        |
| Hover    | `color-brand-600` | transparent | `color-text-inverse`  | `shadow-md` | none        |
| Focus    | `color-brand-500` | focus ring  | `color-text-inverse`  | ring 2px    | none        |
| Active   | `color-brand-700` | transparent | `color-text-inverse`  | none        | scale(0.98) |
| Disabled | `color-bg-muted`  | transparent | `color-text-disabled` | none        | none        |
| Loading  | `color-brand-500` | transparent | transparent           | `shadow-sm` | none        |

### Variantes

- **Secondary:** bg `color-bg-default` | border `1px solid color-border-default` | texto `color-text-primary` | hover bg `color-bg-subtle`
- **Ghost:** bg transparent | border transparent | texto `color-text-secondary` | hover bg `color-bg-subtle`
- **Danger:** bg `#DC2626` | hover `#B91C1C` | active `#991B1B` | texto `color-text-inverse`
- **Icon-only:** Width = Height | Padding `spacing-2` | Sem label | Tooltip obrigatório

### Micro-interação

- `background-color, border-color, color, box-shadow` — `duration-fast` (100ms) — `ease-in-out`
- **Click/Press:** `scale(0.98)`, shadow remove — `duration-instant` (50ms) — `ease-in`

---

## Input

**Propósito:** Campo de texto de linha única para formulários e search.

### Especificação Visual

| Atributo      | Valor / Token                                                           |
| ------------- | ----------------------------------------------------------------------- |
| Height        | 36px                                                                    |
| Padding H     | `spacing-3` (12px)                                                      |
| Padding V     | `spacing-2` (8px)                                                       |
| Border        | `1px solid color-border-default`                                        |
| Border radius | `radius-sm` (4px)                                                       |
| Background    | `color-bg-default`                                                      |
| Fonte texto   | `font-sans`, `text-base` (14px), `weight-regular`                       |
| Label         | `text-sm` (13px), `weight-medium`, `color-text-primary`, `mb spacing-1` |
| Helper text   | `text-xs` (12px), `color-text-secondary`, `mt spacing-1`                |

### Estados

| Estado   | Background         | Border                 | Sombra         |
| -------- | ------------------ | ---------------------- | -------------- |
| Default  | `color-bg-default` | `color-border-default` | none           |
| Hover    | `color-bg-default` | `color-border-strong`  | none           |
| Focus    | `color-bg-default` | `color-border-focus`   | `shadow-inner` |
| Disabled | `color-bg-muted`   | `color-border-muted`   | none           |
| Error    | `color-error-bg`   | `color-error-border`   | none           |

---

## Textarea

**Propósito:** Campo de texto multilinha para conteúdo longo.

### Especificação Visual

| Atributo          | Valor / Token                                        |
| ----------------- | ---------------------------------------------------- |
| Height mínima     | 96px (4 linhas)                                      |
| Padding           | `spacing-3` (12px) em todos os lados                 |
| Border            | `1px solid color-border-default`                     |
| Border radius     | `radius-sm` (4px)                                    |
| Fonte             | `font-sans`, `text-base` (14px), `weight-regular`    |
| Resize            | vertical only (`resize: vertical`)                   |
| Character counter | `text-xs`, `color-text-tertiary`, alinhado à direita |

Counter: `color-warning-text` ao atingir 80% do limite; `color-error-text` ao atingir 100%.

---

## Select (Radix UI)

**Propósito:** Seleção de uma opção de lista fechada.

### Especificação Visual

| Atributo         | Valor / Token                            |
| ---------------- | ---------------------------------------- |
| Trigger height   | 36px                                     |
| Trigger padding  | `spacing-3` H / `spacing-2` V            |
| Border           | `1px solid color-border-default`         |
| Border radius    | `radius-sm` (4px)                        |
| Content bg       | `color-bg-elevated`                      |
| Content shadow   | `shadow-lg`                              |
| Content radius   | `radius-lg` (8px)                        |
| Item height      | 32px                                     |
| Item hover bg    | `color-bg-subtle`                        |
| Item selecionado | `color-brand-50` bg + `color-text-brand` |
| Z-index content  | 50                                       |

### Micro-interação

- **Content enter:** `opacity 0→1, translateY(-4px)→0` — `duration-normal` (200ms) — `ease-out`
- **Chevron:** `rotate 0→-180deg` — `duration-normal` — `ease-in-out`

---

## Skeleton

**Propósito:** Placeholder de carregamento.

```css
@keyframes shimmer {
  from {
    background-position: -200% 0;
  }
  to {
    background-position: 200% 0;
  }
}

.skeleton {
  background: linear-gradient(
    90deg,
    var(--color-bg-muted) 25%,
    var(--color-bg-subtle) 50%,
    var(--color-bg-muted) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}
```

---

## Spinner

| Tamanho | px   | Uso                     |
| ------- | ---- | ----------------------- |
| xs      | 12px | Inline em texto         |
| sm      | 16px | Dentro de botões        |
| md      | 24px | Cards e painéis         |
| lg      | 32px | Loading a nível de page |
| xl      | 48px | Full-screen overlay     |

- SVG com `circle` + `stroke-dasharray` para arco giratório
- Cor: `currentColor` (herda do contexto)
- Velocidade: `animation: spin 700ms linear infinite`

---

## EmptyState

**Propósito:** Comunicar ausência de conteúdo.

### Especificação Visual

| Atributo    | Valor / Token                                             |
| ----------- | --------------------------------------------------------- |
| Ícone size  | 48px, `color-text-tertiary`                               |
| Ícone mb    | `spacing-4` (16px)                                        |
| Título font | `text-lg` (16px), `weight-semibold`, `color-text-primary` |
| Título mb   | `spacing-2` (8px)                                         |
| Desc font   | `text-base` (14px), `color-text-secondary`                |
| Desc max-w  | 320px                                                     |
| Alinhamento | centralizado (flex col, items-center)                     |
| Padding     | `spacing-16` (64px) vertical                              |

---

## ErrorState

**Propósito:** Comunicar falha e oferecer recuperação.

### Especificação Visual

| Atributo       | Valor / Token                                        |
| -------------- | ---------------------------------------------------- |
| Banner bg      | `color-error-bg`                                     |
| Banner border  | `1px solid color-error-border` (left: 4px)           |
| Banner padding | `spacing-4` H / `spacing-3` V                        |
| Banner radius  | `radius-md` (6px)                                    |
| Ícone          | AlertCircle 20px, `color-error-text`, `mr spacing-3` |
| Texto font     | `text-sm` (13px), `color-error-text`                 |
| Retry btn      | Button ghost sm, `ml auto`                           |

---

## Toast / Notification (Radix UI Toast)

**Propósito:** Feedback assíncrono de ações do sistema.

### Especificação Visual

| Atributo      | Valor / Token                 |
| ------------- | ----------------------------- |
| Width         | 320px mínimo / 400px máximo   |
| Padding       | `spacing-4` H / `spacing-3` V |
| Border radius | `radius-lg` (8px)             |
| Shadow        | `shadow-xl`                   |
| Background    | `color-bg-elevated`           |
| Border-left   | 4px solid [cor semântica]     |
| Z-index       | 999                           |
| Auto-dismiss  | 4000ms (suspenso ao hover)    |

### Variantes

| Tipo    | Ícone Lucide  | Border-left color      |
| ------- | ------------- | ---------------------- |
| success | CheckCircle   | `color-success-border` |
| error   | XCircle       | `color-error-border`   |
| warning | AlertTriangle | `color-warning-border` |
| info    | Info          | `color-info-border`    |

---

## Dialog / Modal (Radix UI Dialog)

**Propósito:** Ação ou confirmação que requer foco total.
**Localização:** Confirmações de deleção, ações destrutivas no CMS.

### Especificação Visual

| Atributo        | Valor / Token                              |
| --------------- | ------------------------------------------ |
| Overlay bg      | `color-bg-overlay` (`rgba(17,24,39,0.5)`)  |
| Content bg      | `color-bg-default`                         |
| Content width   | 480px (sm) / 560px (md) / 640px (lg)       |
| Content padding | `spacing-6` (24px)                         |
| Content radius  | `radius-xl` (12px)                         |
| Content shadow  | `shadow-xl`                                |
| Title font      | `text-lg` (16px), `weight-semibold`        |
| Body font       | `text-base` (14px), `color-text-secondary` |
| Footer justify  | `flex-end`                                 |
| Z-index         | 50                                         |

### Micro-interação

- **Content enter:** `opacity 0→1, scale(0.96)→1, translateY(-8px)→0` — `duration-slow` (300ms) — `ease-spring`
- **Content exit:** `opacity 1→0, scale(1)→0.96` — `duration-normal` — `ease-in`

---

## Dropdown Menu (Radix UI DropdownMenu)

**Propósito:** Ações contextuais em lista compacta.
**Localização:** SectionListItem (editar, arquivar, deletar), SubItemListItemCms.

### Especificação Visual

| Atributo       | Valor / Token                      |
| -------------- | ---------------------------------- |
| Content bg     | `color-bg-elevated`                |
| Content shadow | `shadow-lg`                        |
| Content radius | `radius-lg` (8px)                  |
| Content min-w  | 180px                              |
| Item height    | 32px                               |
| Item padding   | `spacing-3` H / `spacing-1.5` V    |
| Item font      | `text-sm` (13px), `weight-regular` |
| Item hover bg  | `color-bg-subtle`                  |
| Z-index        | 50                                 |

### Variantes de Item

| Variante     | Cor texto             | Hover bg          |
| ------------ | --------------------- | ----------------- |
| default      | `color-text-primary`  | `color-bg-subtle` |
| destrutivo   | `color-error-text`    | `color-error-bg`  |
| desabilitado | `color-text-disabled` | none              |

---

## Badge / StatusBadge

**Propósito:** Indicador visual compacto de estado, categoria ou contagem.

### Especificação Visual

| Atributo       | Valor / Token                     |
| -------------- | --------------------------------- |
| Height         | 20px                              |
| Padding        | `spacing-2` H / `spacing-0.5` V   |
| Border radius  | `radius-full` (9999px)            |
| Fonte          | `text-xs` (12px), `weight-medium` |
| Letter-spacing | `wide` (0.025em)                  |
| Dot size       | 6px × 6px, `radius-full`          |

### Variantes

| Variante | Background         | Texto                  | Dot color |
| -------- | ------------------ | ---------------------- | --------- |
| active   | `color-success-bg` | `color-success-text`   | `#10B981` |
| inactive | `color-bg-subtle`  | `color-text-secondary` | `#9CA3AF` |
| warning  | `color-warning-bg` | `color-warning-text`   | `#F59E0B` |
| error    | `color-error-bg`   | `color-error-text`     | `#EF4444` |
| info     | `color-info-bg`    | `color-info-text`      | `#3B82F6` |
| brand    | `color-brand-100`  | `color-text-brand`     | —         |
| neutral  | `color-bg-subtle`  | `color-text-tertiary`  | —         |

---

## Tag

**Propósito:** Rótulo removível ou de categorização.
**Localização:** Filtros, metadata de documentos.

### Especificação Visual

| Atributo      | Valor / Token                     |
| ------------- | --------------------------------- |
| Height        | 22px                              |
| Padding       | `spacing-2` H / `spacing-1` V     |
| Border        | `1px solid color-border-default`  |
| Border radius | `radius-xs` (2px)                 |
| Fonte         | `text-xs` (12px), `weight-medium` |
| Background    | `color-bg-subtle`                 |
| Cor texto     | `color-text-secondary`            |

---

## Tooltip (Radix UI Tooltip)

**Propósito:** Informação contextual ao hover.
**Localização:** Icon-only buttons, NavLinks com sidebar colapsada.

### Especificação Visual

| Atributo      | Valor / Token                               |
| ------------- | ------------------------------------------- |
| Background    | `#1F2937` (escuro fixo)                     |
| Cor texto     | `color-text-inverse`                        |
| Fonte         | `text-xs` (12px), `weight-medium`           |
| Padding       | `spacing-1.5` H (6px) / `spacing-1` V (4px) |
| Border radius | `radius-sm` (4px)                           |
| Max-width     | 200px                                       |
| Delay show    | 400ms                                       |
| Z-index       | 100                                         |

### Micro-interação

- **Enter:** `opacity 0→1, scale(0.96)→scale(1)` — `duration-fast` (100ms) — `ease-out`

---

## Checkbox (Radix UI Checkbox)

| Atributo      | Valor / Token                     |
| ------------- | --------------------------------- |
| Size          | 16px × 16px                       |
| Border        | `1.5px solid color-border-strong` |
| Border radius | `radius-xs` (2px)                 |

| Estado    | Background         | Indicator             |
| --------- | ------------------ | --------------------- |
| Unchecked | `color-bg-default` | oculto                |
| Checked   | `color-brand-500`  | checkmark branco 12px |
| Hover     | `color-brand-50`   | —                     |

---

## Toggle / Switch (Radix UI Switch)

| Atributo     | Valor / Token |
| ------------ | ------------- |
| Track width  | 36px          |
| Track height | 20px          |
| Thumb size   | 16px × 16px   |

| Estado | Track background  | Thumb position |
| ------ | ----------------- | -------------- |
| Off    | `color-bg-muted`  | left: 2px      |
| On     | `color-brand-500` | left: 18px     |

### Micro-interação

- **Thumb:** `left 2px → 18px` — `duration-normal` (200ms) — `ease-spring`

---

## Divider

| Variante      | Especificação                                      |
| ------------- | -------------------------------------------------- |
| Horizontal    | height: 1px, width: 100%, bg: `color-border-muted` |
| Vertical      | width: 1px, height: 100%, bg: `color-border-muted` |
| Margin padrão | `spacing-4` (16px) vertical                        |
