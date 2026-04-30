# Design Tokens — Team Hub

## 4.1 Paleta de Cores

### Sidebar (Surface escura)

```css
--color-sidebar-bg: #1d1e2b; /* fundo da sidebar */
--color-sidebar-bg-hover: #262738; /* hover em nav items */
--color-sidebar-bg-active: #2e3047; /* item ativo selecionado */
--color-sidebar-border: rgba(255, 255, 255, 0.08);
--color-sidebar-text-primary: #f3f4f6;
--color-sidebar-text-secondary: #9ca3bd;
--color-sidebar-text-muted: #6b7280;
--color-sidebar-text-brand: #818cf8; /* links e acento na sidebar */
```

> Tokens vivem exclusivamente no componente `<Sidebar>` como variáveis CSS locais. Use `color-scheme: dark` no elemento para inputs, scrollbars e selects nativos.

### Base (Content Area)

```css
--color-bg-canvas: #f8f9fb; /* fundo da content area */
--color-bg-default: #ffffff; /* superfície padrão (cards, painéis) */
--color-bg-subtle: #f4f5f7; /* fundo levemente destacado */
--color-bg-muted: #ebeced; /* elementos desativados */
--color-bg-elevated: #ffffff; /* modais, dropdowns */
--color-bg-overlay: rgba(17, 24, 39, 0.5); /* backdrop de modais */
```

### Brand / Acento (Purple Linear)

```css
--color-brand-50: #f5f3ff;
--color-brand-100: #ede9fe;
--color-brand-200: #ddd6fe;
--color-brand-300: #c4b5fd;
--color-brand-400: #a78bfa;
--color-brand-500: #5e6ad2; /* ação primária */
--color-brand-600: #4f5abf; /* hover */
--color-brand-700: #3f49af; /* active / pressed */
--color-brand-800: #3730a3;
--color-brand-900: #312e81;
```

### Texto (sobre fundos claros)

```css
--color-text-primary: #111827;
--color-text-secondary: #6b7280;
--color-text-tertiary: #9ca3af;
--color-text-disabled: #d1d5db;
--color-text-inverse: #f9fafb; /* texto sobre fundos escuros */
--color-text-brand: #5e6ad2;
```

### Bordas

```css
--color-border-default: #e5e7eb;
--color-border-strong: #d1d5db;
--color-border-focus: #5e6ad2;
--color-border-muted: #f3f4f6;
```

### Semânticas

```css
/* Sucesso */
--color-success-bg: #ecfdf5;
--color-success-text: #065f46;
--color-success-border: #a7f3d0;

/* Aviso */
--color-warning-bg: #fffbeb;
--color-warning-text: #92400e;
--color-warning-border: #fde68a;

/* Erro */
--color-error-bg: #fef2f2;
--color-error-text: #991b1b;
--color-error-border: #fecaca;

/* Info */
--color-info-bg: #eff6ff;
--color-info-text: #1e40af;
--color-info-border: #bfdbfe;
```

---

## 4.2 Tipografia

```css
--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: "JetBrains Mono", "Fira Code", "Cascadia Code", monospace;
```

### Escala tipográfica

| Nome | rem       | px   | Line-height | Uso principal                      |
| ---- | --------- | ---- | ----------- | ---------------------------------- |
| xs   | 0.75rem   | 12px | 1rem        | Labels menores, captions, counters |
| sm   | 0.8125rem | 13px | 1.25rem     | Metadados, nav items, helper text  |
| base | 0.875rem  | 14px | 1.5rem      | Corpo de texto, labels, parágrafos |
| lg   | 1rem      | 16px | 1.75rem     | Subtítulos, card titles            |
| xl   | 1.25rem   | 20px | 1.75rem     | Títulos de seção                   |
| 2xl  | 1.5rem    | 24px | 2rem        | Page titles                        |
| 3xl  | 1.875rem  | 30px | 2.25rem     | Display headings                   |
| 4xl  | 2.25rem   | 36px | 2.5rem      | Hero titles (404)                  |

### Pesos

| Nome     | Valor | Uso                                   |
| -------- | ----- | ------------------------------------- |
| regular  | 400   | Corpo de texto, descrições, valores   |
| medium   | 500   | Labels, botões, nav items, subtítulos |
| semibold | 600   | Títulos de cards, subtítulos de seção |
| bold     | 700   | Títulos de página, ênfase, 404 code   |

### Letter-spacing

| Nome   | Valor    | Uso                           |
| ------ | -------- | ----------------------------- |
| tight  | -0.025em | Títulos grandes (2xl+)        |
| normal | 0em      | Corpo de texto padrão         |
| wide   | 0.025em  | Labels capslock, tags, badges |

---

## 4.3 Espaçamento

| Token | px    | rem      |
| ----- | ----- | -------- |
| px    | 1px   | —        |
| 0.5   | 2px   | 0.125rem |
| 1     | 4px   | 0.25rem  |
| 1.5   | 6px   | 0.375rem |
| 2     | 8px   | 0.5rem   |
| 2.5   | 10px  | 0.625rem |
| 3     | 12px  | 0.75rem  |
| 4     | 16px  | 1rem     |
| 5     | 20px  | 1.25rem  |
| 6     | 24px  | 1.5rem   |
| 7     | 28px  | 1.75rem  |
| 8     | 32px  | 2rem     |
| 10    | 40px  | 2.5rem   |
| 12    | 48px  | 3rem     |
| 14    | 56px  | 3.5rem   |
| 16    | 64px  | 4rem     |
| 20    | 80px  | 5rem     |
| 24    | 96px  | 6rem     |
| 32    | 128px | 8rem     |

---

## 4.4 Raio de Borda

| Token | Valor  | Uso                           |
| ----- | ------ | ----------------------------- |
| none  | 0      | Sem arredondamento            |
| xs    | 2px    | Badges inline, tags compactas |
| sm    | 4px    | Inputs, selects, textarea     |
| md    | 6px    | Botões, dropdowns, tooltips   |
| lg    | 8px    | Cards, painéis, accordions    |
| xl    | 12px   | Modais, popovers              |
| 2xl   | 16px   | Cards hero, banners           |
| full  | 9999px | Pills, avatars, chips, dots   |

---

## 4.5 Sombras e Elevação

```css
--shadow-none: none;
--shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.04);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.08), 0 4px 6px rgba(0, 0, 0, 0.04);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1), 0 8px 10px rgba(0, 0, 0, 0.04);
--shadow-2xl: 0 25px 50px rgba(0, 0, 0, 0.12);
--shadow-inner: inset 0 2px 4px rgba(0, 0, 0, 0.06);
```

| Nível | Token | Uso                              |
| ----- | ----- | -------------------------------- |
| 2     | sm    | Cards em repouso                 |
| 3     | md    | Cards em hover, toolbars         |
| 4     | lg    | Dropdowns, popovers              |
| 5     | xl    | Modais, dialogs                  |
| —     | inner | Inputs com foco, campos recuados |

---

## 4.6 Animação e Transição

```css
/* Durações */
--duration-instant: 50ms;
--duration-fast: 100ms;
--duration-normal: 200ms;
--duration-slow: 300ms;
--duration-slower: 500ms;

/* Easings */
--ease-linear: cubic-bezier(0, 0, 1, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

| Easing      | Uso                                                     |
| ----------- | ------------------------------------------------------- |
| ease-out    | Entradas (página, modal, dropdown, accordion open)      |
| ease-in     | Saídas (dismiss, fechar, accordion close)               |
| ease-in-out | Transições de estado (hover, toggle on/off)             |
| ease-spring | Micro-feedback (button press, accordion open overshoot) |
| ease-bounce | Confirmações visuais (checkmark animado, toast enter)   |
