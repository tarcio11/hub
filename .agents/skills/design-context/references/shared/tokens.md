# Design Tokens — Team Hub v4.0 (Noctis Linear Dark)

> Paleta extraída diretamente do Linear via Playwright. 100% dark — sem área clara.

---

## 4.1 Paleta de Cores

### Backgrounds & Surfaces

```css
--color-bg-canvas:    #08090A;  /* root — fundo da página */
--color-bg-app:       #141516;  /* app shell, sidebar, navbar */
--color-bg-surface:   #1C1C1F;  /* cards, table rows, painéis */
--color-bg-elevated:  #23252A;  /* dropdowns, tooltips, popovers */
--color-bg-overlay:   #2D2E31;  /* modals, dialogs */
--color-bg-inset:     #18191A;  /* inset dentro de painéis */
--color-bg-input:     #1C1C1F;  /* inputs de formulário */
--color-bg-backdrop:  rgba(0,0,0,0.60);  /* backdrop de modal */
```

### Brand / Acento (Linear Purple)

```css
--color-brand-50:   rgba(94,106,210,0.06);
--color-brand-100:  rgba(94,106,210,0.12);
--color-brand-200:  rgba(94,106,210,0.20);
--color-brand-300:  #8B92E8;   /* texto brand claro */
--color-brand-400:  #7880DE;
--color-brand-500:  #5E6AD2;   /* ação primária */
--color-brand-600:  #4F5ABF;   /* hover */
--color-brand-700:  #3F49AF;   /* active / pressed */
--color-brand-800:  #2F3899;
--color-brand-900:  #1F2780;
```

### Texto

```css
--color-text-primary:    #F7F8F8;  /* headings, body, labels */
--color-text-secondary:  #8A8F98;  /* metadados, captions */
--color-text-tertiary:   #62666D;  /* hints, placeholders */
--color-text-disabled:   #3A3D44;  /* desativado */
--color-text-inverse:    #08090A;  /* texto escuro sobre brand/claro */
--color-text-brand:      #5E6AD2;  /* links, ênfase brand */
--color-text-on-brand:   #FFFFFF;  /* texto sobre bg brand sólido */
```

### Bordas

```css
--color-border-muted:    rgba(255,255,255,0.04);  /* separadores sutilíssimos */
--color-border-default:  rgba(255,255,255,0.08);  /* bordas padrão */
--color-border-strong:   rgba(255,255,255,0.12);  /* bordas com ênfase */
--color-border-stronger: rgba(255,255,255,0.20);  /* bordas interativas */
--color-border-focus:    #5E6AD2;                  /* ring de foco */
```

### Sidebar

```css
--color-sidebar-bg:           #141516;
--color-sidebar-item-hover:   rgba(255,255,255,0.04);
--color-sidebar-item-active:  rgba(255,255,255,0.08);
--color-sidebar-text:         #8A8F98;
--color-sidebar-text-active:  #F7F8F8;
--color-sidebar-text-muted:   #62666D;
--color-sidebar-border:       rgba(255,255,255,0.06);
--color-sidebar-brand:        #5E6AD2;
```

### Semânticas

```css
/* Sucesso — verde */
--color-success-bg:     rgba(74,181,93,0.10);
--color-success-text:   #4AB55D;
--color-success-border: rgba(74,181,93,0.20);

/* Aviso — âmbar */
--color-warning-bg:     rgba(245,166,35,0.10);
--color-warning-text:   #F5A623;
--color-warning-border: rgba(245,166,35,0.20);

/* Erro — vermelho */
--color-error-bg:       rgba(229,72,77,0.10);
--color-error-text:     #E5484D;
--color-error-border:   rgba(229,72,77,0.20);

/* Info — brand */
--color-info-bg:        rgba(94,106,210,0.10);
--color-info-text:      #8B92E8;
--color-info-border:    rgba(94,106,210,0.20);
```

### Decoration / Status Colors

```css
--color-teal:    #26B5A4;   /* status on-track */
--color-red:     #E5484D;   /* status at-risk */
--color-amber:   #F5A623;   /* status off-track */
--color-green:   #4AB55D;   /* status done */
--color-blue:    #3B82F6;   /* status planning */
--color-purple:  #8B5CF6;   /* status in-review */
```

---

## 4.2 Tipografia

```css
--font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: var(--font-jetbrains), "JetBrains Mono", "Fira Code", monospace;
```

### Escala

| Token       | Size       | Line-height | Uso típico                        |
|-------------|------------|-------------|-----------------------------------|
| `text-xs`   | 0.75rem    | 1rem        | eyebrows, timestamps, badges      |
| `text-sm`   | 0.8125rem  | 1.125rem    | labels, metadata, sidebar items   |
| `text-base` | 0.875rem   | 1.375rem    | corpo de texto principal          |
| `text-lg`   | 1rem       | 1.5rem      | títulos de seção                  |
| `text-xl`   | 1.125rem   | 1.625rem    | subtítulos de página              |
| `text-2xl`  | 1.375rem   | 1.875rem    | título de tela                    |
| `text-3xl`  | 1.75rem    | 2.25rem     | hero / nome do projeto            |

> **Tamanho base do Linear é compacto** — `text-sm` (0.8125rem / 13px) é o tamanho padrão da UI, não `text-base`.

### Pesos

```
font-normal   : 400
font-medium   : 500
font-semibold : 600
font-bold     : 700
```

### Letter-spacing

```
tracking-tight  : -0.016em  (títulos grandes)
tracking-normal : 0          (corpo)
tracking-wide   : 0.04em     (eyebrows uppercase)
```

---

## 4.3 Espaçamento

Escala de 4px base (idêntica ao Tailwind padrão). Tokens relevantes:

```
space-0.5  : 2px
space-1    : 4px
space-1.5  : 6px
space-2    : 8px
space-2.5  : 10px
space-3    : 12px
space-4    : 16px
space-5    : 20px
space-6    : 24px
space-8    : 32px
space-10   : 40px
space-12   : 48px
space-16   : 64px
```

**Padrão de padding por contexto:**
- Sidebar item: `6px 8px` (py-1.5 px-2)
- Page header: `32px 32px 16px` (px-8 pt-8 pb-4)
- Table row: `0 16px` (px-4) com `height: 36px`
- Card: `16px` (p-4)
- Modal: `24px` (p-6)
- Dropdown item: `6px 8px` (py-1.5 px-2)

---

## 4.4 Border Radius

```css
--radius-none : 0
--radius-xs   : 3px   /* badges, tags compactos */
--radius-sm   : 4px   /* botões, inputs, table cells */
--radius-md   : 6px   /* cards, dropdowns */
--radius-lg   : 8px   /* modais, painéis */
--radius-xl   : 12px  /* toasts, cards grandes */
--radius-full : 9999px /* pills, avatares */
```

---

## 4.5 Sombra / Elevação

```css
--shadow-xs  : 0 1px 2px rgba(0,0,0,0.40);
--shadow-sm  : 0 2px 4px rgba(0,0,0,0.50);
--shadow-md  : 0 4px 8px rgba(0,0,0,0.60), 0 1px 2px rgba(0,0,0,0.40);
--shadow-lg  : 0 8px 24px rgba(0,0,0,0.70), 0 2px 4px rgba(0,0,0,0.40);
--shadow-xl  : 0 16px 48px rgba(0,0,0,0.80), 0 4px 8px rgba(0,0,0,0.40);
--shadow-none: none
```

> Em dark mode as sombras são mais escuras e intensas — use opacidade alta.

---

## 4.6 Animação / Motion

```css
/* Durations */
--duration-instant  : 50ms
--duration-fast     : 100ms
--duration-normal   : 150ms
--duration-slow     : 250ms
--duration-slower   : 400ms

/* Easings */
--ease-linear       : linear
--ease-in           : cubic-bezier(0.4, 0, 1, 1)
--ease-out          : cubic-bezier(0, 0, 0.2, 1)
--ease-in-out       : cubic-bezier(0.4, 0, 0.2, 1)
--ease-spring       : cubic-bezier(0.34, 1.56, 0.64, 1)
```

**Padrões de motion do Linear:**
- Hover de item: background em `100ms ease-out`
- Dropdown open: `opacity 0→1 + translateY -4px→0` em `150ms ease-out`
- Modal open: `opacity 0→1 + scale 0.97→1` em `200ms ease-out`
- Tab switch: conteúdo `opacity 0→1` em `100ms ease-out`
- Sidebar collapse: `width 250ms ease-in-out`

---

## 4.7 Breakpoints

```
sm  : 640px
md  : 768px
lg  : 1024px
xl  : 1280px
2xl : 1536px
```

**Layout fixo:** sidebar 240px + content fluida. Sem responsividade mobile neste escopo.

