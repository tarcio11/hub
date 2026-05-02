# Global Components — Team Hub v4.0 (100% Dark)

> Todos os componentes usam os tokens de `tokens.md`. Tema escuro único — sem variante light.

---

## AppShell

**Propósito:** layout raiz da aplicação — sidebar fixa + content area fluida.

```
┌──────────────────────────────────────────────────────┐
│  Sidebar 240px fixed  │  Content area fluid          │
│  bg: --color-bg-app   │  bg: --color-bg-canvas       │
│                       │  overflow-y: auto             │
└──────────────────────────────────────────────────────┘
```

| Atributo           | Valor                          |
|--------------------|--------------------------------|
| Display            | flex, h-screen, overflow-hidden |
| Sidebar width      | 240px, shrink-0                |
| Sidebar bg         | `--color-bg-app` (#141516)     |
| Sidebar border-right | 1px solid `--color-sidebar-border` |
| Content bg         | `--color-bg-canvas` (#08090A)  |
| Content overflow   | auto                           |

---

## Sidebar

**Propósito:** navegação global fixa à esquerda. Espelho direto do Linear sidebar.

### Anatomia

```
┌─ Sidebar (240px) ──────────────────┐
│  [Logo/Workspace header]           │
│  [Search + Compose icons]          │
│  ─────────────────────────────     │
│  [Nav Group: Workspace]            │
│    • Projetos                      │
│  ─────────────────────────────     │
│  [Nav Group: Admin] (se admin)     │
│    • CMS                           │
│  ─────────────────────────────     │
│  [Bottom: versão / help]           │
└────────────────────────────────────┘
```

### Workspace Header

| Atributo        | Valor                                              |
|-----------------|----------------------------------------------------|
| Height          | 48px                                               |
| Padding         | `8px 12px`                                         |
| Display         | flex, items-center, gap-2                          |
| Logo/icon       | 24×24px, `--color-text-primary`                    |
| Workspace name  | `text-sm font-semibold`, `--color-text-primary`    |
| Chevron         | 16×16px, `--color-text-tertiary`                   |
| Hover           | background `--color-sidebar-item-hover`, radius-md |

### Nav Item

| Estado   | Background                        | Text                         | Icon               |
|----------|-----------------------------------|------------------------------|--------------------|
| Default  | transparent                       | `--color-sidebar-text`       | `--color-sidebar-text` |
| Hover    | `--color-sidebar-item-hover`      | `--color-text-primary`       | `--color-text-primary` |
| Active   | `--color-sidebar-item-active`     | `--color-sidebar-text-active`| `--color-sidebar-text-active` |

```
height: 30px
padding: 6px 8px (py-1.5 px-2)
border-radius: --radius-sm (4px)
font-size: text-sm (0.8125rem)
font-weight: font-medium
display: flex, items-center, gap-2
icon: 16×16px
transition: background 100ms ease-out, color 100ms ease-out
```

### Nav Section Label

```
font-size: text-xs (0.75rem)
font-weight: font-medium
color: --color-sidebar-text-muted (#62666D)
letter-spacing: tracking-wide
text-transform: uppercase
padding: 16px 8px 4px
```

### Micro-interação
- Hover: background fadeIn `100ms ease-out`
- Active selection: background imediato (sem transição)
- Icon: herda cor do texto, mesma transição

---

## PageHeader

**Propósito:** cabeçalho de uma tela — título + ações globais da página.

### Variante: Simples (Projects Index)

```
padding: 24px 32px 20px
h1: text-2xl font-semibold --color-text-primary
subtitle: text-sm --color-text-secondary, margin-top 2px
actions: flex gap-2, float right
```

### Variante: Project Header (Workspace)

```
padding: 28px 32px 0
icon: 32×32px bg --color-bg-elevated rounded-md p-1.5
name: text-2xl font-semibold --color-text-primary, margin-top 12px
description: text-sm --color-text-secondary, margin-top 4px, line-clamp-2
breadcrumb: text-xs --color-text-tertiary, flex items-center gap-1
```

---

## TabBar (Dinâmica)

**Propósito:** navegação por tabs no topo de um workspace. As tabs são configuráveis por tipo de entidade — não hardcoded.

### Anatomia

```
┌─ TabBar ────────────────────────────────────────────────┐
│  [Tab 1]  [Tab 2 ●]  [Tab 3]  [Tab 4]                   │
│  ─────────────────────────────────────────── (divider)   │
└─────────────────────────────────────────────────────────┘
```

```
height: 40px
padding: 0 32px
border-bottom: 1px solid --color-border-default
background: --color-bg-canvas
display: flex, align-items: flex-end
gap: 0 (tabs têm próprio padding)
sticky: top-0 z-10
backdrop-filter: blur(8px) quando sticky
```

### Tab Item

| Estado    | Color                         | Border-bottom               | Background       |
|-----------|-------------------------------|-----------------------------|------------------|
| Default   | `--color-text-tertiary`       | none                        | transparent      |
| Hover     | `--color-text-secondary`      | 2px solid rgba(255,255,255,0.12) | transparent |
| Active    | `--color-text-primary`        | 2px solid `--color-brand-500` | transparent   |

```
height: 40px
padding: 0 12px
font-size: text-sm (0.8125rem)
font-weight: font-medium (active: font-semibold)
cursor: pointer
transition: color 100ms ease-out, border-bottom 100ms ease-out
white-space: nowrap
```

**Nota arquitetural — tabs dinâmicas:**
As tabs são renderizadas a partir de uma config de entidade (`EntityConfig.tabs[]`). Cada tab tem:
- `id: string` — chave da URL (`?tab=overview`)
- `label: string` — texto exibido
- `icon?: ReactNode` — opcional
A tab ativa é determinada pelo query param `?tab=`. Default: primeira tab da config.

---

## ProjectListTable

**Propósito:** tabela linear de projetos. Idêntico ao `/projects/all` do Linear.

### Anatomia

```
┌─ TableHeader ──────────────────────────────────────────────────────────┐
│  ☐  Nome                         Status    Recursos  Links   Acesso    │
├────────────────────────────────────────────────────────────────────────┤
│  ☐  [ProjectRow]                                                        │
│  ☐  [ProjectRow]                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

### TableHeader

```
height: 36px
padding: 0 16px
border-bottom: 1px solid --color-border-default
background: transparent
font-size: text-xs
font-weight: font-medium
color: --color-text-tertiary
display: grid (ver grid abaixo)
```

Grid de colunas:
```
"nome status recursos links acesso"
minmax(320px,1fr)  120px  96px  80px  96px
```

### ProjectListRow

| Estado    | Background                    | Text                       |
|-----------|-------------------------------|----------------------------|
| Default   | transparent                   | `--color-text-primary`     |
| Hover     | `--color-bg-surface` (#1C1C1F)| `--color-text-primary`     |
| Selected  | `--color-bg-elevated`         | `--color-text-primary`     |

```
height: 36px
padding: 0 16px
border-bottom: 1px solid --color-border-muted
cursor: pointer
display: grid (mesmas colunas do header)
align-items: center
transition: background 100ms ease-out
border-radius: 0  (linear não arredonda rows)
```

**Célula Nome:**
```
display: flex, items-center, gap-2
icon: 16×16px --color-text-tertiary
name: text-sm font-medium --color-text-primary
description: text-xs --color-text-tertiary, truncate, max-w-xs
```

**Célula Status:**
Ver componente `StatusBadge`.

---

## StatusBadge

**Propósito:** pill colorido indicando estado de saúde de um projeto.

```
display: inline-flex
align-items: center
gap: 4px
padding: 2px 6px
border-radius: --radius-full
font-size: text-xs
font-weight: font-medium
border: 1px solid (cor semântica border)
```

| Variant     | Bg                              | Text                        | Dot color           |
|-------------|----------------------------------|-----------------------------|--------------------|
| `on-track`  | `--color-success-bg`            | `--color-success-text`      | `#4AB55D`          |
| `at-risk`   | `--color-warning-bg`            | `--color-warning-text`      | `#F5A623`          |
| `off-track` | `--color-error-bg`              | `--color-error-text`        | `#E5484D`          |
| `done`      | `rgba(74,181,93,0.08)`         | `#4AB55D`                   | `#4AB55D`          |
| `paused`    | `rgba(255,255,255,0.06)`       | `--color-text-secondary`    | `#62666D`          |
| `backlog`   | `rgba(255,255,255,0.04)`       | `--color-text-tertiary`     | `#3A3D44`          |

Dot: `6×6px`, `border-radius: full`, background = dot color.

---

## Button

**Anatomia:** icon-left? + label + icon-right? (todos opcionais)

### Especificação base

```
height: 30px (sm), 34px (md — padrão), 38px (lg)
padding: 0 10px (sm), 0 12px (md), 0 14px (lg)
border-radius: --radius-sm (4px)
font-size: text-sm
font-weight: font-medium
display: inline-flex, items-center, gap-1.5
transition: background 100ms, color 100ms, box-shadow 100ms
```

### Variantes

| Variant     | Default bg                   | Default border            | Default text            | Hover bg                     |
|-------------|------------------------------|---------------------------|-------------------------|------------------------------|
| `primary`   | `--color-brand-500`          | none                      | `#FFFFFF`               | `--color-brand-600`          |
| `secondary` | `--color-bg-surface`         | `--color-border-default`  | `--color-text-primary`  | `--color-bg-elevated`        |
| `ghost`     | transparent                  | none                      | `--color-text-secondary`| `--color-bg-surface`         |
| `danger`    | `--color-error-bg`           | `--color-error-border`    | `--color-error-text`    | `rgba(229,72,77,0.16)`      |
| `icon-only` | transparent                  | none                      | `--color-text-secondary`| `--color-bg-surface`         |

Estados comuns (active: scale 0.98, disabled: opacity-40, focus: `--color-border-focus` ring 2px offset 1px):

---

## Input / Textarea / Select

```
height: 34px (input), auto (textarea min-h 80px)
padding: 7px 10px
background: --color-bg-input (#1C1C1F)
border: 1px solid --color-border-default
border-radius: --radius-sm
font-size: text-sm
color: --color-text-primary
placeholder-color: --color-text-tertiary
transition: border 100ms ease-out, box-shadow 100ms ease-out
```

| Estado    | Border                      | Box-shadow                          |
|-----------|-----------------------------|-------------------------------------|
| Default   | `--color-border-default`    | none                                |
| Hover     | `--color-border-strong`     | none                                |
| Focus     | `--color-border-focus`      | 0 0 0 2px rgba(94,106,210,0.20)     |
| Error     | `--color-error-border`      | 0 0 0 2px rgba(229,72,77,0.16)      |
| Disabled  | `--color-border-muted`      | none, opacity-50                    |

---

## Badge

```
display: inline-flex, items-center
padding: 1px 6px
border-radius: --radius-xs (3px)
font-size: text-xs
font-weight: font-medium
border: 1px solid
```

| Variant    | Bg                             | Text                      | Border                        |
|------------|--------------------------------|---------------------------|-------------------------------|
| `default`  | `rgba(255,255,255,0.06)`      | `--color-text-secondary`  | `rgba(255,255,255,0.08)`     |
| `brand`    | `--color-brand-100`           | `--color-brand-300`       | `--color-brand-200`           |
| `success`  | `--color-success-bg`          | `--color-success-text`    | `--color-success-border`      |
| `warning`  | `--color-warning-bg`          | `--color-warning-text`    | `--color-warning-border`      |
| `error`    | `--color-error-bg`            | `--color-error-text`      | `--color-error-border`        |

---

## Dropdown Menu

```
background: --color-bg-elevated (#23252A)
border: 1px solid --color-border-strong
border-radius: --radius-md (6px)
box-shadow: --shadow-lg
padding: 4px
min-width: 160px
z-index: 50
```

**Dropdown Item:**
```
height: 30px
padding: 6px 8px
border-radius: --radius-xs (3px)
font-size: text-sm
color: --color-text-primary
display: flex, items-center, gap-2
```

| Estado  | Background                        |
|---------|-----------------------------------|
| Default | transparent                       |
| Hover   | `rgba(255,255,255,0.06)`         |
| Active  | `rgba(255,255,255,0.10)`         |
| Danger  | `rgba(229,72,77,0.10)`, text `--color-error-text` |

**Abre:** `opacity 0→1 + translateY -4px→0`, `150ms ease-out`
**Fecha:** `opacity 1→0 + translateY 0→-4px`, `100ms ease-in`

---

## Avatar

```
border-radius: --radius-full
background: --color-bg-elevated
color: --color-text-secondary
font-size: text-xs font-semibold
display: flex, items-center, justify-center
border: 1px solid --color-border-default
```

| Size   | Dimensions |
|--------|-----------|
| `xs`   | 20×20px   |
| `sm`   | 24×24px   |
| `md`   | 32×32px   |
| `lg`   | 40×40px   |

---

## EmptyState

```
display: flex, flex-col, items-center, justify-center
padding: 48px 24px
text-align: center
max-width: 360px
margin: 0 auto
```

| Elemento   | Estilo                                                  |
|------------|---------------------------------------------------------|
| Icon       | 40×40px, `--color-text-disabled`, margin-bottom 16px    |
| Title      | text-base font-semibold, `--color-text-primary`         |
| Description| text-sm, `--color-text-secondary`, margin-top 4px       |
| CTA Button | `primary` variant, margin-top 20px                      |

---

## Skeleton

```
background: linear-gradient(90deg,
  rgba(255,255,255,0.04) 0%,
  rgba(255,255,255,0.08) 50%,
  rgba(255,255,255,0.04) 100%
)
background-size: 200% 100%
animation: shimmer 1.5s ease-in-out infinite
border-radius: --radius-xs
```

Shimmer keyframe: `from { background-position: 200% 0 } to { background-position: -200% 0 }`

---

## Toast / Notification

```
background: --color-bg-elevated (#23252A)
border: 1px solid --color-border-strong
border-radius: --radius-md
box-shadow: --shadow-lg
padding: 12px 14px
max-width: 360px
display: flex, gap-3, items-start
```

**Enter:** `translateY(100%) → translateY(0)`, `200ms ease-out`
**Exit:** `opacity 1→0 + translateY(0) → translateY(8px)`, `150ms ease-in`

---

## Modal / Dialog

```
backdrop: --color-bg-backdrop, blur(4px)
panel: background --color-bg-overlay (#2D2E31)
       border: 1px solid --color-border-strong
       border-radius: --radius-lg (8px)
       box-shadow: --shadow-xl
       max-w: 480px (sm), 560px (md), 720px (lg)
       padding: 24px
```

**Enter:** `scale 0.97→1 + opacity 0→1`, `200ms ease-out`
**Exit:** `scale 1→0.97 + opacity 1→0`, `150ms ease-in`

