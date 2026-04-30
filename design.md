# Design System — Team Hub

> **Versão:** 1.0 | **Designer:** Luxury UI Agent | **Data:** 2026-04-29
> Baseado em: front-end-spec.md

---

## 1. 🎯 Visão e Princípios de Design

**Team Hub** é uma base de conhecimento interna para equipes — um espaço onde o conhecimento organizacional é organizado, acessado e mantido com clareza e velocidade. A identidade visual une o rigor técnico do Linear ao foco editorial de ferramentas como Outline e Notion, resultando em uma interface que respeita o usuário sem nunca entrar em seu caminho.

### Princípios

1. **Clareza acima de tudo** — A informação deve ser encontrada, lida e compreendida sem fricção. Cada decisão visual serve à legibilidade e ao foco.
2. **Densidade equilibrada** — Nem esparso nem lotado. O conteúdo respira, mas não desperdiça espaço de uma ferramenta de uso diário.
3. **Contexto pelo chrome** — A sidebar grafite dá orientação e identidade; o canvas branco entrega foco total ao conteúdo.
4. **Consistência sistêmica** — Tokens, não valores avulsos. Componentes, não estilos ad hoc. Cada pixel tem uma fonte de verdade única.
5. **Interação com propósito** — Animações e transições reforçam a estrutura hierárquica; nunca decoram por decoração.

---

## 2. 🔍 Referências e Inspirações

### 1. Linear — linear.app
**Tipo:** Project management tool
**Relevância:** Design system de referência direto; sidebar dark + content light é o padrão adotado no Team Hub.
- Cores dominantes: sidebar `#1B1C24`, acento `#5E6AD2`, canvas branco
- Tipografia: Inter, 14px base, hierarquia rigorosa com pesos 400/500/600
- Padrão visual: minimalista técnico, densidade equilibrada, muito espaço respirando
- Componentes notáveis: NavLinks com estados precisos, badges compactos, command palette
- Micro-interações: hover instantâneos (100ms), accordion suave
- **O que adaptamos:** sidebar tokens completos, accent color, tamanho base 14px, ritmo de espaçamento

### 2. Outline — getoutline.com
**Tipo:** Team knowledge base
**Relevância:** Produto da mesma categoria — base de conhecimento para equipes com navegação em árvore.
- Cores dominantes: sidebar `#1F2022`, content branco, acento azul-violeta
- Tipografia: Inter, ênfase na legibilidade de documentos longos
- Padrão visual: editorial técnico, hierarquia de navegação clara
- Componentes notáveis: editor inline, sidebar colapsável, search integrada
- **O que adaptamos:** estrutura de documento, accordion de sub-itens, padrão de search inline na sidebar

### 3. Notion — notion.so
**Tipo:** All-in-one workspace
**Relevância:** Referência em hierarquia de conteúdo e navegação em árvore colapsável.
- Cores dominantes: branco/offwhite dominante, sidebar cinza-clara, acento azul
- Tipografia: Inter 16px, line-height generoso (1.6), foco em leitura prolongada
- Padrão visual: clean editorial, intencionalmente simples
- Componentes notáveis: sidebar pages tree, inline editing, database views, breadcrumbs
- **O que adaptamos:** padrão de accordion para sub-itens, empty state layout, breadcrumb pattern

### 4. Height — height.app
**Tipo:** Project management
**Relevância:** Sidebar dark + content light com cards color-coded para identidade visual de projetos.
- Cores dominantes: sidebar `#1A1B25`, cards com cores identificadoras por projeto
- Tipografia: Inter 13-14px, densidade controlada
- Padrão visual: sofisticado e funcional, identidade por cor
- Componentes notáveis: color-coded items, list views com badges de status, reorder drag
- **O que adaptamos:** section cards com cores identificadoras, badge de status ativo/inativo

### 5. Craft — craft.do
**Tipo:** Document editor premium
**Relevância:** Foco em edição de conteúdo e estrutura de documentos com grid de home polido.
- Cores dominantes: neutros quentes, cards com elevação sutil
- Tipografia: SF Pro/Inter, hierarquia editorial com espaçamento generoso
- Padrão visual: premium, editorial, minimalismo com personalidade
- Componentes notáveis: card grid na home, document view clean, ColorPicker nativo
- **O que adaptamos:** grid de section cards na hub home, stagger de entrada de cards

### 6. Slab — slab.com
**Tipo:** Team knowledge base
**Relevância:** Produto direto da categoria, com search de referência e snippet highlights.
- Cores dominantes: branco dominante, sidebar clara, acento azul
- Tipografia: Inter, densidade leve, foco em leitura
- Padrão visual: clean corporativo bem-executado
- Componentes notáveis: search com highlights de termo, document viewer polido
- **O que adaptamos:** search result items com snippets destacados, highlight de termo buscado

### 7. Vercel — vercel.com/dashboard
**Tipo:** Developer platform
**Relevância:** Dashboard CMS com lista de projetos e ações inline — padrão de referência para listas administrativas.
- Cores dominantes: dark mode sofisticado; light mode branco puro
- Tipografia: Inter 14px, tracking tight em títulos, hierarquia precisa
- Padrão visual: técnico premium, densidade equilibrada, ações contextuas ao hover
- Componentes notáveis: list items com ações hover-reveal, status badges, skeletons exatos
- **O que adaptamos:** CMS dashboard layout, list items de seções com ações, skeleton pattern

### 8. Stripe — stripe.com/dashboard
**Tipo:** Financial platform
**Relevância:** Padrão gold-standard de formulários estruturados e CMS de dados.
- Cores dominantes: sidebar slate, content branco puro, acento violeta
- Tipografia: Inter, hierarquia de labels e inputs muito precisa, 14px base
- Padrão visual: confiável, detalhista, sem espaço para ambiguidade
- Componentes notáveis: form layouts com seções, select refinado, estados de erro inline
- **O que adaptamos:** SectionForm e SubItemForm layout, padrão de label + input + helper text

### 9. Raycast — raycast.com
**Tipo:** Productivity launcher
**Relevância:** Search experience de referência com resultados inline e badges de tipo.
- Cores dominantes: dark premium, acentos vibrantes, contraste extremo
- Tipografia: Inter, tamanhos compactos para scan rápido
- Padrão visual: dark luxury com interações instantâneas
- Componentes notáveis: search results com ícones, badges, keyboard shortcuts, highlight
- **O que adaptamos:** search results dropdown com tipo badge, snippet highlighted, hit area

### 10. Radix UI — radix-ui.com
**Tipo:** Design system / component library primitiva
**Relevância:** Base técnica de Radix UI utilizada no produto (Select, Dialog, Dropdown, Tooltip).
- Cores dominantes: grays naturais de alta qualidade, acentos suaves
- Tipografia: Inter, densidade equilibrada, escala precisa
- Padrão visual: sistemático, acessível por natureza
- Componentes notáveis: Select, Dialog, Dropdown Menu, Tooltip com acessibilidade exemplar
- **O que adaptamos:** especificações visuais de Select, Dialog, Dropdown, Tooltip

### 11. Pitch — pitch.com
**Tipo:** Presentation tool
**Relevância:** Sidebar dark com navegação colapsável e transições de animação bem executadas.
- Cores dominantes: sidebar `#1C1D24`, content claro, acento color-coded
- Tipografia: Inter, escala bem definida, peso semibold em destaque
- Padrão visual: moderno, polido, animações com personalidade
- Componentes notáveis: sidebar com seções colapsáveis, toolbar condensada, accordion animations
- **O que adaptamos:** sidebar navigation structure, accordion animations com ease-spring

### 12. Coda — coda.io
**Tipo:** Doc + app platform
**Relevância:** Híbrido entre documento e app — similar em uso a bases de conhecimento com CMS próprio.
- Cores dominantes: neutros claros, acento roxo-azul próximo ao Linear
- Tipografia: Inter 14px, equilibrado entre editorial e funcional
- Padrão visual: equilibrado, sem excessos, foco na tarefa
- Componentes notáveis: inline forms, reorder controls, color picker em formulários
- **O que adaptamos:** ColorPicker, ReorderControls compactos, MarkdownEditor wrapper

---

## 3. 🎨 Direção Visual

**Direção confirmada:** Linear Elevado
**Referências base:** Linear Design System, Outline, Radix UI

### Resumo das decisões

| Decisão | Valor |
|---|---|
| Paleta | Graphite Split |
| Sidebar | Grafite escuro `#1D1E2B` |
| Content area | Branco `#FFFFFF` |
| Canvas | `#F8F9FB` |
| Acento | Roxo Linear `#5E6AD2` |
| Tipografia principal | Inter Puro |
| Tipografia código | JetBrains Mono |
| Tamanho base | 14px equilibrado |
| Densidade | Equilibrada |
| Sidebar width | 240px fixo |
| Sub-itens | Accordion inline com animação |
| CMS | Telas create/edit unificadas por contexto |
| Search | Dropdown inline na sidebar + página /search |

### Identidade visual

O Team Hub usa o contraste deliberado entre o **chrome grafite** (sidebar) e o **conteúdo claro** (canvas + painéis brancos) para criar distinção imediata entre navegação e conteúdo. O roxo `#5E6AD2` atua como acento único e inconfundível — ações primárias, itens ativos, bordas de foco, links de marca. A Inter garante legibilidade técnica em qualquer tamanho; JetBrains Mono confere identidade ao código inline.

### Nota de implementação — Tema escuro isolado na sidebar

A sidebar usa tema escuro isolado enquanto o restante da aplicação opera em light mode. A implementação correta no Tailwind v4 + Next.js App Router:

```css
/* globals.css — variáveis de sidebar como escopo local */
.sidebar-dark {
  --color-bg: var(--color-sidebar-bg);
  --color-text-primary: var(--color-sidebar-text-primary);
  color-scheme: dark; /* garante scrollbars, inputs e selects no tema correto */
}
```

```tsx
// components/Sidebar.tsx
<aside className="sidebar-dark" style={{ colorScheme: 'dark' }}>
  {/* Todos os filhos herdam os tokens de sidebar */}
</aside>
```

**Nunca** use classes `dark:` do Tailwind no root document — isso criaria conflito com o light mode global. Aplique os tokens `--color-sidebar-*` exclusivamente dentro do componente `<Sidebar>`.

---

## 4. 🔤 Tokens de Design

### 4.1 Paleta de Cores

#### Sidebar (Surface escura)

```css
--color-sidebar-bg             : #1D1E2B;  /* fundo da sidebar */
--color-sidebar-bg-hover       : #262738;  /* hover em nav items */
--color-sidebar-bg-active      : #2E3047;  /* item ativo selecionado */
--color-sidebar-border         : rgba(255,255,255,0.08);
--color-sidebar-text-primary   : #F3F4F6;
--color-sidebar-text-secondary : #9CA3BD;
--color-sidebar-text-muted     : #6B7280;
--color-sidebar-text-brand     : #818CF8;  /* links e acento na sidebar */
```

> **Nota:** Estes tokens vivem exclusivamente no componente `<Sidebar>` como variáveis CSS locais. Use `color-scheme: dark` no elemento para que inputs, scrollbars e selects nativos também utilizem o tema escuro sem poluir o root document.

#### Base (Content Area — Backgrounds & Surfaces)

```css
--color-bg-canvas    : #F8F9FB;              /* fundo da content area */
--color-bg-default   : #FFFFFF;              /* superfície padrão (cards, painéis) */
--color-bg-subtle    : #F4F5F7;              /* fundo levemente destacado */
--color-bg-muted     : #EBECED;              /* elementos desativados */
--color-bg-elevated  : #FFFFFF;              /* modais, dropdowns */
--color-bg-overlay   : rgba(17,24,39,0.5);  /* backdrop de modais */
```

#### Brand / Acento (Purple Linear)

```css
--color-brand-50  : #F5F3FF;
--color-brand-100 : #EDE9FE;
--color-brand-200 : #DDD6FE;
--color-brand-300 : #C4B5FD;
--color-brand-400 : #A78BFA;
--color-brand-500 : #5E6AD2;  /* ação primária */
--color-brand-600 : #4F5ABF;  /* hover */
--color-brand-700 : #3F49AF;  /* active / pressed */
--color-brand-800 : #3730A3;
--color-brand-900 : #312E81;
```

#### Texto (sobre fundos claros)

```css
--color-text-primary   : #111827;
--color-text-secondary : #6B7280;
--color-text-tertiary  : #9CA3AF;
--color-text-disabled  : #D1D5DB;
--color-text-inverse   : #F9FAFB;  /* texto sobre fundos escuros */
--color-text-brand     : #5E6AD2;
```

#### Bordas

```css
--color-border-default : #E5E7EB;
--color-border-strong  : #D1D5DB;
--color-border-focus   : #5E6AD2;
--color-border-muted   : #F3F4F6;
```

#### Semânticas

```css
/* Sucesso */
--color-success-bg     : #ECFDF5;
--color-success-text   : #065F46;
--color-success-border : #A7F3D0;

/* Aviso */
--color-warning-bg     : #FFFBEB;
--color-warning-text   : #92400E;
--color-warning-border : #FDE68A;

/* Erro */
--color-error-bg       : #FEF2F2;
--color-error-text     : #991B1B;
--color-error-border   : #FECACA;

/* Info */
--color-info-bg        : #EFF6FF;
--color-info-text      : #1E40AF;
--color-info-border    : #BFDBFE;
```

---

### 4.2 Tipografia

```css
--font-sans : 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono : 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
```

#### Escala tipográfica

| Nome | rem      | px  | Line-height | Uso principal                            |
|------|----------|-----|-------------|------------------------------------------|
| xs   | 0.75rem  | 12px| 1rem        | Labels menores, captions, counters       |
| sm   | 0.8125rem| 13px| 1.25rem     | Metadados, nav items, helper text        |
| base | 0.875rem | 14px| 1.5rem      | Corpo de texto, labels, parágrafos       |
| lg   | 1rem     | 16px| 1.75rem     | Subtítulos, card titles                  |
| xl   | 1.25rem  | 20px| 1.75rem     | Títulos de seção                         |
| 2xl  | 1.5rem   | 24px| 2rem        | Page titles                              |
| 3xl  | 1.875rem | 30px| 2.25rem     | Display headings                         |
| 4xl  | 2.25rem  | 36px| 2.5rem      | Hero titles (usado no 404)               |

#### Pesos

| Nome     | Valor | Uso                                     |
|----------|-------|-----------------------------------------|
| regular  | 400   | Corpo de texto, descrições, valores     |
| medium   | 500   | Labels, botões, nav items, subtítulos   |
| semibold | 600   | Títulos de cards, subtítulos de seção   |
| bold     | 700   | Títulos de página, ênfase, 404 code     |

#### Letter-spacing

| Nome   | Valor     | Uso                            |
|--------|-----------|--------------------------------|
| tight  | -0.025em  | Títulos grandes (2xl+)         |
| normal | 0em       | Corpo de texto padrão          |
| wide   | 0.025em   | Labels capslock, tags, badges  |

---

### 4.3 Espaçamento

| Token | px    | rem      |
|-------|-------|----------|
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

### 4.4 Raio de Borda

| Token | Valor  | Uso                                     |
|-------|--------|-----------------------------------------|
| none  | 0      | Sem arredondamento                      |
| xs    | 2px    | Badges inline, tags compactas           |
| sm    | 4px    | Inputs, selects, textarea               |
| md    | 6px    | Botões, dropdowns, tooltips             |
| lg    | 8px    | Cards, painéis, accordions              |
| xl    | 12px   | Modais, popovers                        |
| 2xl   | 16px   | Cards hero, banners                     |
| full  | 9999px | Pills, avatars, chips, dots             |

---

### 4.5 Sombras e Elevação

```css
--shadow-none  : none;
--shadow-xs    : 0 1px 2px rgba(0,0,0,0.05);
--shadow-sm    : 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md    : 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04);
--shadow-lg    : 0 10px 15px rgba(0,0,0,0.08), 0 4px 6px rgba(0,0,0,0.04);
--shadow-xl    : 0 20px 25px rgba(0,0,0,0.10), 0 8px 10px rgba(0,0,0,0.04);
--shadow-2xl   : 0 25px 50px rgba(0,0,0,0.12);
--shadow-inner : inset 0 2px 4px rgba(0,0,0,0.06);
```

| Nível | Token       | Uso                                   |
|-------|-------------|---------------------------------------|
| 0     | none        | Elementos planos, inputs              |
| 1     | xs          | Badges elevados                       |
| 2     | sm          | Cards em repouso                      |
| 3     | md          | Cards em hover, toolbars              |
| 4     | lg          | Dropdowns, popovers                   |
| 5     | xl          | Modais, dialogs                       |
| 6     | 2xl         | Overlays de alta prioridade           |
| —     | inner       | Inputs com foco, campos recuados      |

---

### 4.6 Animação e Transição

```css
/* Durações */
--duration-instant : 50ms;
--duration-fast    : 100ms;
--duration-normal  : 200ms;
--duration-slow    : 300ms;
--duration-slower  : 500ms;

/* Easings */
--ease-linear  : cubic-bezier(0, 0, 1, 1);
--ease-in      : cubic-bezier(0.4, 0, 1, 1);
--ease-out     : cubic-bezier(0, 0, 0.2, 1);
--ease-in-out  : cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring  : cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-bounce  : cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

| Easing    | Uso                                                      |
|-----------|----------------------------------------------------------|
| ease-out  | Entradas (página, modal, dropdown, accordion open)       |
| ease-in   | Saídas (dismiss, fechar, accordion close)                |
| ease-in-out | Transições de estado (hover, toggle on/off)            |
| ease-spring | Micro-feedback (button press, accordion open overshoot)|
| ease-bounce | Confirmações visuais (checkmark animado, toast enter)  |

---

## 5. 📐 Componentes

---

### Button

**Propósito:** Ação primária e secundária do sistema. Comunica hierarquia de ações pelo peso visual.
**Localização:** Formulários, toolbars, empty states, confirmações de modal, ações do CMS.

#### Anatomia
- Container (fundo + borda arredondada)
- Ícone leading (opcional, 16px, Lucide)
- Label (texto)
- Ícone trailing (opcional, 16px, Lucide)
- Spinner (estado loading — substitui label/ícones)

#### Especificação Visual

| Atributo      | Valor / Token                                          |
|---------------|--------------------------------------------------------|
| Height        | 28px (sm) / 32px (default) / 40px (lg)                |
| Padding H     | `spacing-3` (12px)                                     |
| Padding V     | `spacing-2` (8px)                                      |
| Border radius | `radius-md` (6px)                                      |
| Fonte         | `font-sans`, `text-sm` (13px), `weight-medium`         |
| Gap ícone     | `spacing-1.5` (6px)                                    |
| Ícone size    | 16px                                                   |
| Transição     | `background-color, border-color, color, box-shadow`    |

#### Estados

| Estado   | Background        | Border      | Texto                 | Sombra      | Transform   |
|----------|-------------------|-------------|-----------------------|-------------|-------------|
| Default  | `color-brand-500` | transparent | `color-text-inverse`  | `shadow-sm` | none        |
| Hover    | `color-brand-600` | transparent | `color-text-inverse`  | `shadow-md` | none        |
| Focus    | `color-brand-500` | focus ring  | `color-text-inverse`  | ring 2px    | none        |
| Active   | `color-brand-700` | transparent | `color-text-inverse`  | none        | scale(0.98) |
| Disabled | `color-bg-muted`  | transparent | `color-text-disabled` | none        | none        |
| Loading  | `color-brand-500` | transparent | transparent           | `shadow-sm` | none        |

Focus ring: `outline: 2px solid var(--color-border-focus); outline-offset: 2px`

#### Variantes

**Secondary:**
- Background: `color-bg-default` | Border: `1px solid color-border-default`
- Texto: `color-text-primary` | Hover bg: `color-bg-subtle` | Hover border: `color-border-strong`

**Ghost:**
- Background: transparent | Border: transparent
- Texto: `color-text-secondary` | Hover bg: `color-bg-subtle` | Hover texto: `color-text-primary`

**Danger:**
- Background: `#DC2626` | Hover: `#B91C1C` | Active: `#991B1B`
- Texto: `color-text-inverse`

**Icon-only:**
- Width = Height (28/32/40px) | Padding: `spacing-2` | Sem label
- Border radius: `radius-md` | Tooltip via Radix UI obrigatório

#### Micro-interação
- **Transition:** `background-color, border-color, color, box-shadow` — `duration-fast` (100ms) — `ease-in-out`
- **Hover:** background escurece um step, shadow eleva de sm→md
- **Click/Press:** `scale(0.98)`, shadow remove — `duration-instant` (50ms) — `ease-in`

---

### Input

**Propósito:** Campo de texto de linha única para formulários e search.
**Localização:** SectionForm, SubItemForm, SearchBar, filtros do CMS.

#### Anatomia
- Label (acima, obrigatório para acessibilidade)
- Container (border + background)
- Ícone leading (opcional, 16px)
- Campo de texto
- Ícone trailing (opcional: clear button, visibility toggle)
- Helper text / Error message (abaixo)

#### Especificação Visual

| Atributo      | Valor / Token                                          |
|---------------|--------------------------------------------------------|
| Height        | 36px                                                   |
| Padding H     | `spacing-3` (12px)                                     |
| Padding V     | `spacing-2` (8px)                                      |
| Border        | `1px solid color-border-default`                       |
| Border radius | `radius-sm` (4px)                                      |
| Background    | `color-bg-default`                                     |
| Fonte texto   | `font-sans`, `text-base` (14px), `weight-regular`      |
| Cor texto     | `color-text-primary`                                   |
| Placeholder   | `color-text-tertiary`                                  |
| Label         | `text-sm` (13px), `weight-medium`, `color-text-primary`, `mb spacing-1` |
| Helper text   | `text-xs` (12px), `color-text-secondary`, `mt spacing-1` |
| Ícone leading | 16px, `color-text-tertiary`, `mr spacing-2`            |

#### Estados

| Estado    | Background       | Border                  | Texto                 | Sombra         |
|-----------|------------------|-------------------------|-----------------------|----------------|
| Default   | `color-bg-default` | `color-border-default` | `color-text-primary`  | none           |
| Hover     | `color-bg-default` | `color-border-strong`  | `color-text-primary`  | none           |
| Focus     | `color-bg-default` | `color-border-focus`   | `color-text-primary`  | `shadow-inner` |
| Filled    | `color-bg-default` | `color-border-default` | `color-text-primary`  | none           |
| Disabled  | `color-bg-muted`   | `color-border-muted`   | `color-text-disabled` | none           |
| Error     | `color-error-bg`   | `color-error-border`   | `color-text-primary`  | none           |
| Read-only | `color-bg-subtle`  | `color-border-muted`   | `color-text-secondary`| none           |

#### Variantes
- **Com ícone leading:** `padding-left: spacing-9` (36px)
- **Com ícone trailing:** `padding-right: spacing-9` (36px)
- **Com erro:** label → `color-error-text`, helper text → `color-error-text`, border → `color-error-border`

#### Micro-interação
- **Transition:** `border-color, box-shadow, background-color` — `duration-fast` (100ms) — `ease-in-out`
- **Focus:** border → `color-border-focus`, `shadow-inner` aparece suavemente
- **Error shake:** `translateX(-4px → 4px → -2px → 2px → 0)` — 300ms — uma vez ao submit inválido

---

### Textarea

**Propósito:** Campo de texto multilinha para conteúdo longo.
**Localização:** SectionForm (description), anotações e observações.

#### Anatomia
- Label (acima)
- Container (textarea + borda)
- Character counter (canto inferior direito, opcional)
- Helper text / Error message (abaixo)

#### Especificação Visual

| Atributo        | Valor / Token                                          |
|-----------------|--------------------------------------------------------|
| Height mínima   | 96px (4 linhas)                                        |
| Padding         | `spacing-3` (12px) em todos os lados                  |
| Border          | `1px solid color-border-default`                       |
| Border radius   | `radius-sm` (4px)                                      |
| Background      | `color-bg-default`                                     |
| Fonte           | `font-sans`, `text-base` (14px), `weight-regular`      |
| Line-height     | 1.5rem (24px)                                          |
| Resize          | vertical only (`resize: vertical`)                     |
| Character counter | `text-xs`, `color-text-tertiary`, alinhado à direita |

#### Estados
Idênticos ao Input (Default, Hover, Focus, Filled, Disabled, Error).

#### Micro-interação
- **Resize:** `transition: height duration-normal ease-out`
- **Counter:** → `color-warning-text` ao atingir 80% do limite; → `color-error-text` ao atingir 100%

---

### Select

**Propósito:** Seleção de uma opção de lista fechada. Implementado via Radix UI Select.
**Localização:** SubItemForm (type: document | external_link), SectionForm (status), filtros CMS.

#### Anatomia
- Label (acima)
- Trigger (container clicável): ícone leading opcional + valor/placeholder + ChevronDown
- Content (portal Radix): Viewport com Items, Separators e Group Labels

#### Especificação Visual

| Atributo        | Valor / Token                           |
|-----------------|------------------------------------------|
| Trigger height  | 36px                                     |
| Trigger padding | `spacing-3` H / `spacing-2` V           |
| Border          | `1px solid color-border-default`         |
| Border radius   | `radius-sm` (4px)                        |
| Background      | `color-bg-default`                       |
| Fonte trigger   | `text-base` (14px), `weight-regular`     |
| Content bg      | `color-bg-elevated`                      |
| Content shadow  | `shadow-lg`                              |
| Content radius  | `radius-lg` (8px)                        |
| Content padding | `spacing-1` (4px) vertical              |
| Item height     | 32px                                     |
| Item padding    | `spacing-3` H / `spacing-1.5` V         |
| Item hover bg   | `color-bg-subtle`                        |
| Item selecionado| `color-brand-50` bg + `color-text-brand` |
| Checkmark       | 16px, `color-brand-500`, trailing        |
| Chevron         | 16px, `color-text-tertiary`              |
| Z-index content | 50                                       |

#### Estados do Trigger

| Estado   | Background       | Border                  | Texto                 |
|----------|------------------|-------------------------|-----------------------|
| Closed   | `color-bg-default` | `color-border-default` | `color-text-primary`  |
| Hover    | `color-bg-default` | `color-border-strong`  | `color-text-primary`  |
| Open     | `color-bg-default` | `color-border-focus`   | `color-text-primary`  |
| Disabled | `color-bg-muted`   | `color-border-muted`   | `color-text-disabled` |

#### Micro-interação
- **Content enter:** `opacity 0→1, translateY(-4px)→0` — `duration-normal` (200ms) — `ease-out`
- **Content exit:** `opacity 1→0, translateY(0)→-4px` — `duration-fast` (100ms) — `ease-in`
- **Chevron:** `rotate 0→-180deg` — `duration-normal` — `ease-in-out`
- **Item hover:** background instantâneo — `duration-instant` (50ms)

---

### Checkbox

**Propósito:** Seleção binária ou múltipla. Implementado via Radix UI Checkbox.
**Localização:** Filtros, confirmações em dialog, listas com ação em lote.

#### Anatomia
- Container quadrado (border + background)
- Indicator (checkmark SVG animado)
- Label (texto ao lado direito)

#### Especificação Visual

| Atributo      | Valor / Token                             |
|---------------|-------------------------------------------|
| Size          | 16px × 16px                               |
| Border        | `1.5px solid color-border-strong`         |
| Border radius | `radius-xs` (2px)                         |
| Background    | `color-bg-default`                        |
| Gap label     | `spacing-2` (8px)                         |
| Label font    | `text-base` (14px), `weight-regular`      |
| Label color   | `color-text-primary`                      |

#### Estados

| Estado       | Background        | Border             | Indicator           |
|--------------|-------------------|--------------------|---------------------|
| Unchecked    | `color-bg-default`| `color-border-strong` | oculto           |
| Checked      | `color-brand-500` | `color-brand-500`  | checkmark branco 12px |
| Indeterminate| `color-brand-500` | `color-brand-500`  | dash branco 10px    |
| Hover        | `color-brand-50`  | `color-brand-400`  | —                   |
| Disabled     | `color-bg-muted`  | `color-border-muted`| —                  |

#### Micro-interação
- **Indicator enter:** `scale(0)→scale(1)` — `duration-fast` (100ms) — `ease-spring`
- **Background:** cor muda — `duration-fast` — `ease-in-out`

---

### Toggle / Switch

**Propósito:** Estado binário on/off de configuração. Implementado via Radix UI Switch.
**Localização:** SubItemForm (status ativo/inativo), configurações futuras.

#### Anatomia
- Track (container retangular)
- Thumb (círculo deslizante interno)

#### Especificação Visual

| Atributo     | Valor / Token              |
|--------------|---------------------------|
| Track width  | 36px                       |
| Track height | 20px                       |
| Track radius | `radius-full`              |
| Thumb size   | 16px × 16px                |
| Thumb radius | `radius-full`              |
| Thumb color  | `#FFFFFF`                  |
| Thumb shadow | `shadow-sm`                |

#### Estados

| Estado    | Track background    | Thumb position |
|-----------|---------------------|----------------|
| Off       | `color-bg-muted`    | left: 2px      |
| On        | `color-brand-500`   | left: 18px     |
| Hover Off | `color-border-strong` | left: 2px    |
| Hover On  | `color-brand-600`   | left: 18px     |
| Disabled  | `color-bg-muted`    | opacity: 0.5   |

#### Micro-interação
- **Thumb:** `left 2px → 18px` — `duration-normal` (200ms) — `ease-spring`
- **Track color:** `color-bg-muted → color-brand-500` — `duration-normal` — `ease-in-out`

---

### Badge / StatusBadge

**Propósito:** Indicador visual compacto de estado, categoria ou contagem.
**Localização:** SectionCard (status), NavLink (count), SearchResultItem (tipo), SectionListItem CMS.

#### Anatomia
- Container (pill)
- Dot indicator (opcional, 6px, `radius-full`)
- Label texto

#### Especificação Visual

| Atributo      | Valor / Token                              |
|---------------|--------------------------------------------|
| Height        | 20px                                       |
| Padding       | `spacing-2` H / `spacing-0.5` V           |
| Border radius | `radius-full` (9999px)                     |
| Fonte         | `text-xs` (12px), `weight-medium`          |
| Letter-spacing| `wide` (0.025em)                           |
| Dot size      | 6px × 6px, `radius-full`                  |
| Gap dot/label | `spacing-1.5` (6px)                        |

#### Variantes de Status

| Variante | Background          | Texto                   | Border                  | Dot color |
|----------|---------------------|-------------------------|-------------------------|-----------|
| active   | `color-success-bg`  | `color-success-text`    | `color-success-border`  | `#10B981` |
| inactive | `color-bg-subtle`   | `color-text-secondary`  | `color-border-default`  | `#9CA3AF` |
| warning  | `color-warning-bg`  | `color-warning-text`    | `color-warning-border`  | `#F59E0B` |
| error    | `color-error-bg`    | `color-error-text`      | `color-error-border`    | `#EF4444` |
| info     | `color-info-bg`     | `color-info-text`       | `color-info-border`     | `#3B82F6` |
| brand    | `color-brand-100`   | `color-text-brand`      | `color-brand-200`       | —         |
| neutral  | `color-bg-subtle`   | `color-text-tertiary`   | `color-border-muted`    | —         |

---

### Tag

**Propósito:** Rótulo removível ou de categorização. Menor e mais inline que Badge.
**Localização:** Filtros, metadata de documentos, seleções múltiplas.

#### Especificação Visual

| Atributo      | Valor / Token                              |
|---------------|--------------------------------------------|
| Height        | 22px                                       |
| Padding       | `spacing-2` H / `spacing-1` V             |
| Border        | `1px solid color-border-default`           |
| Border radius | `radius-xs` (2px)                          |
| Fonte         | `text-xs` (12px), `weight-medium`          |
| Background    | `color-bg-subtle`                          |
| Cor texto     | `color-text-secondary`                     |
| Ícone remove  | X 12px, `color-text-tertiary`, `ml spacing-1` |

#### Micro-interação
- **Remove hover:** X → `color-error-text` — `duration-fast` — `ease-in-out`
- **Mount:** `opacity 0→1` — `duration-fast`
- **Unmount:** `opacity 1→0, scale(0.9)` — `duration-fast`

---

### Tooltip

**Propósito:** Informação contextual ao hover sobre elementos sem label visível. Implementado via Radix UI Tooltip.
**Localização:** Icon-only buttons, NavLinks com sidebar colapsada, badges truncados.

#### Anatomia
- Trigger (qualquer elemento wrappado)
- Content (balão de texto flutuante)
- Arrow (seta direcional apontando para o trigger)

#### Especificação Visual

| Atributo      | Valor / Token                                   |
|---------------|-------------------------------------------------|
| Background    | `#1F2937` (escuro fixo, independente de tema)   |
| Cor texto     | `color-text-inverse`                            |
| Fonte         | `text-xs` (12px), `weight-medium`               |
| Padding       | `spacing-1.5` H (6px) / `spacing-1` V (4px)    |
| Border radius | `radius-sm` (4px)                               |
| Shadow        | `shadow-md`                                     |
| Max-width     | 200px                                           |
| Delay show    | 400ms                                           |
| Delay hide    | 0ms                                             |
| Z-index       | 100                                             |

#### Micro-interação
- **Enter:** `opacity 0→1, scale(0.96)→scale(1)` — `duration-fast` (100ms) — `ease-out`
- **Exit:** `opacity 1→0` — `duration-fast` — `ease-in`
- **Posição:** top por padrão; auto-flip para bottom se não houver espaço

---

### Dialog / Modal

**Propósito:** Ação ou confirmação que requer foco total. Implementado via Radix UI Dialog.
**Localização:** Confirmações de deleção, avisos críticos, ações destrutivas no CMS.

#### Anatomia
- Overlay (backdrop full-screen)
- Content (painel central)
  - Header: ícone opcional + título + close button (X)
  - Body: conteúdo, forms, mensagem
  - Footer: ações alinhadas à direita

#### Especificação Visual

| Atributo        | Valor / Token                              |
|-----------------|--------------------------------------------|
| Overlay bg      | `color-bg-overlay` (`rgba(17,24,39,0.5)`) |
| Content bg      | `color-bg-default`                         |
| Content width   | 480px (sm) / 560px (md) / 640px (lg)      |
| Content padding | `spacing-6` (24px)                         |
| Content radius  | `radius-xl` (12px)                         |
| Content shadow  | `shadow-xl`                                |
| Header gap      | `spacing-3` (12px)                         |
| Title font      | `text-lg` (16px), `weight-semibold`        |
| Body font       | `text-base` (14px), `color-text-secondary` |
| Footer gap      | `spacing-3` (12px)                         |
| Footer justify  | `flex-end`                                 |
| Close button    | icon-only ghost 32px, X 16px              |
| Z-index         | 50                                         |

#### Micro-interação
- **Overlay enter:** `opacity 0→1` — `duration-normal` (200ms) — `ease-out`
- **Content enter:** `opacity 0→1, scale(0.96)→1, translateY(-8px)→0` — `duration-slow` (300ms) — `ease-spring`
- **Content exit:** `opacity 1→0, scale(1)→0.96` — `duration-normal` — `ease-in`
- **Focus trap:** primeiro elemento focável recebe foco ao montar
- **Dismiss:** Escape ou click no overlay fecha; body scroll retorna

---

### Toast / Notification

**Propósito:** Feedback assíncrono de ações do sistema. Não-bloqueante, auto-descartável.
**Localização:** Global — sucesso de save, erro de API, confirmações de ação.

#### Anatomia
- Container (painel elevado)
- Border-left colorida (indicador semântico)
- Ícone (20px, semântico por tipo)
- Coluna de texto: título + descrição opcional
- Botão de ação (opcional)
- Close button (X)
- Progress bar (auto-dismiss indicator)

#### Especificação Visual

| Atributo       | Valor / Token                               |
|----------------|---------------------------------------------|
| Width          | 320px mínimo / 400px máximo                 |
| Padding        | `spacing-4` H / `spacing-3` V              |
| Border radius  | `radius-lg` (8px)                           |
| Shadow         | `shadow-xl`                                 |
| Background     | `color-bg-elevated`                         |
| Border-left    | 4px solid [cor semântica]                   |
| Ícone size     | 20px                                        |
| Title font     | `text-base` (14px), `weight-semibold`       |
| Desc font      | `text-sm` (13px), `color-text-secondary`    |
| Z-index        | 999                                         |
| Auto-dismiss   | 4000ms (suspenso ao hover)                  |

#### Variantes

| Tipo    | Ícone Lucide   | Border-left color      | Ícone color          |
|---------|----------------|------------------------|----------------------|
| success | CheckCircle    | `color-success-border` | `color-success-text` |
| error   | XCircle        | `color-error-border`   | `color-error-text`   |
| warning | AlertTriangle  | `color-warning-border` | `color-warning-text` |
| info    | Info           | `color-info-border`    | `color-info-text`    |

#### Micro-interação
- **Enter:** `translateX(calc(100% + 24px))→0, opacity 0→1` — `duration-slow` (300ms) — `ease-spring`
- **Exit:** `translateX(0)→calc(100% + 24px), opacity 1→0` — `duration-normal` (200ms) — `ease-in`
- **Progress bar:** 100%→0% linearmente em 4000ms; pausa ao hover

---

### Dropdown Menu

**Propósito:** Ações contextuais em lista compacta. Implementado via Radix UI DropdownMenu.
**Localização:** SectionListItem (editar, arquivar, deletar), SubItemListItemCms.

#### Anatomia
- Trigger (botão de 3 pontos `MoreHorizontal` ou chevron)
- Content (painel flutuante portal)
  - Label de grupo (opcional)
  - Item com ícone
  - Item destrutivo
  - Separator

#### Especificação Visual

| Atributo        | Valor / Token                            |
|-----------------|------------------------------------------|
| Content bg      | `color-bg-elevated`                      |
| Content shadow  | `shadow-lg`                              |
| Content radius  | `radius-lg` (8px)                        |
| Content padding | `spacing-1` (4px) vertical             |
| Content min-w   | 180px                                    |
| Item height     | 32px                                     |
| Item padding    | `spacing-3` H / `spacing-1.5` V         |
| Item font       | `text-sm` (13px), `weight-regular`       |
| Item gap ícone  | `spacing-2` (8px)                        |
| Item ícone size | 16px, `color-text-secondary`             |
| Item hover bg   | `color-bg-subtle`                        |
| Separator       | `1px solid color-border-muted`, `my spacing-1` |
| Label           | `text-xs` (12px), `weight-semibold`, `color-text-tertiary`, uppercase |
| Z-index         | 50                                       |

#### Variantes de Item

| Variante     | Cor texto              | Ícone color            | Hover bg         |
|--------------|------------------------|------------------------|------------------|
| default      | `color-text-primary`   | `color-text-secondary` | `color-bg-subtle`|
| destrutivo   | `color-error-text`     | `color-error-text`     | `color-error-bg` |
| desabilitado | `color-text-disabled`  | `color-text-disabled`  | none             |

#### Micro-interação
- **Content enter:** `opacity 0→1, scale(0.95)→1, translateY(-4px)→0` — `duration-normal` — `ease-out`
- **Content exit:** `opacity 1→0, scale(1)→0.95` — `duration-fast` — `ease-in`
- **Item hover:** bg instantâneo — `duration-instant` (50ms)

---

### Skeleton

**Propósito:** Placeholder de carregamento para conteúdo de forma conhecida. Evita layout shift.
**Localização:** SectionCardSkeleton, SubItemSkeleton, linhas de lista no CMS.

#### Especificação Visual

| Atributo      | Valor / Token                     |
|---------------|-----------------------------------|
| Background    | `color-bg-muted` (base)           |
| Border radius | `radius-sm` (4px) padrão          |
| Animação      | shimmer (gradiente deslizante)    |

#### Animação shimmer

```css
@keyframes shimmer {
  from { background-position: -200% 0; }
  to   { background-position:  200% 0; }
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

### Spinner / Loader

**Propósito:** Indicador de carregamento indeterminado — quando a duração é desconhecida.
**Localização:** Botões em loading state, overlay de submissão de form, transições de página.

#### Especificação Visual

| Tamanho | px   | Uso                     |
|---------|------|-------------------------|
| xs      | 12px | Inline em texto         |
| sm      | 16px | Dentro de botões        |
| md      | 24px | Cards e painéis         |
| lg      | 32px | Loading a nível de page |
| xl      | 48px | Full-screen overlay     |

- SVG com `circle` + `stroke-dasharray` para arco giratório
- Cor: `currentColor` (herda do contexto)
- Velocidade: `animation: spin 700ms linear infinite`

---

### Divider

**Propósito:** Separação visual entre seções de conteúdo.
**Localização:** Entre grupos de campos em formulário, separadores em dropdown.

#### Especificação Visual

| Variante     | Especificação                                                         |
|--------------|-----------------------------------------------------------------------|
| Horizontal   | height: 1px, width: 100%, bg: `color-border-muted`                   |
| Vertical     | width: 1px, height: 100%, bg: `color-border-muted`                   |
| Com label    | flex row, label `text-xs color-text-tertiary`, bordas em ambos os lados |
| Margin padrão| `spacing-4` (16px) vertical                                          |

---

### EmptyState

**Propósito:** Comunicar ausência de conteúdo e orientar o usuário ao próximo passo.
**Localização:** Hub Home (sem seções), SearchResults (sem resultados), SubItemList (sem sub-itens), CMS Dashboard (sem seções criadas).

#### Anatomia
- Ícone Lucide (48px, `color-text-tertiary`)
- Título (obrigatório)
- Descrição (opcional)
- CTA Button (opcional)

#### Especificação Visual

| Atributo    | Valor / Token                                             |
|-------------|-----------------------------------------------------------|
| Ícone size  | 48px, `color-text-tertiary`                               |
| Ícone mb    | `spacing-4` (16px)                                        |
| Título font | `text-lg` (16px), `weight-semibold`, `color-text-primary` |
| Título mb   | `spacing-2` (8px)                                         |
| Desc font   | `text-base` (14px), `color-text-secondary`                |
| Desc max-w  | 320px                                                     |
| Desc mb     | `spacing-6` (24px) quando há CTA                         |
| Alinhamento | centralizado (flex col, items-center)                     |
| Padding     | `spacing-16` (64px) vertical                              |

---

### ErrorState

**Propósito:** Comunicar falha e oferecer caminho de recuperação.
**Localização:** Qualquer tela com chamada de API que falhou.

#### Anatomia
- Banner (fundo `color-error-bg`, borda esquerda `color-error-border`)
- Ícone AlertCircle (20px, `color-error-text`)
- Mensagem de erro
- Botão "Tentar novamente"

#### Especificação Visual

| Atributo       | Valor / Token                                  |
|----------------|------------------------------------------------|
| Banner bg      | `color-error-bg`                               |
| Banner border  | `1px solid color-error-border` (left: 4px)     |
| Banner padding | `spacing-4` H / `spacing-3` V                 |
| Banner radius  | `radius-md` (6px)                              |
| Ícone          | 20px, `color-error-text`, `mr spacing-3`       |
| Texto font     | `text-sm` (13px), `color-error-text`           |
| Retry btn      | Button ghost sm, `ml auto`                     |

---

### Sidebar

**Propósito:** Navegação principal da aplicação. Chrome persistente de tema escuro.
**Localização:** Presente em todas as telas exceto 404.

#### Anatomia
- Container (240px fixo, dark, full height)
- Logo / Header (topo, 56px)
- SearchBar (abaixo do logo)
- NavSection principal (lista de NavLinks com acordeão de sub-itens, scroll interno)
- NavSection inferior (links utilitários, link CMS)
- Scrollbar interno (apenas na área de NavLinks)

#### Especificação Visual

| Atributo      | Valor / Token                                  |
|---------------|------------------------------------------------|
| Width         | 240px fixo                                     |
| Height        | 100vh                                          |
| Background    | `--color-sidebar-bg` (`#1D1E2B`)               |
| Border right  | `1px solid color-sidebar-border`               |
| Padding H     | `spacing-3` (12px)                             |
| Logo height   | 56px, `padding spacing-3`                      |
| Logo font     | `text-lg` (16px), `weight-bold`                |
| Logo color    | `color-sidebar-text-primary`                   |
| Overflow      | scroll apenas no NavSection principal          |
| Scrollbar     | width 4px, thumb `color-sidebar-bg-active`     |

#### Nota de implementação

```tsx
// components/Sidebar.tsx
<aside
  className="sidebar-dark w-60 shrink-0 h-screen flex flex-col"
  style={{ colorScheme: 'dark' }}
>
  {/* Filhos usam as variáveis --color-sidebar-* */}
</aside>
```

---

### SearchBar

**Propósito:** Campo de busca global integrado na sidebar com dropdown de resultados inline.
**Localização:** Sidebar, abaixo do logo.

#### Anatomia
- Container input (dark style)
- Ícone Search leading (16px)
- Input text
- Badge de atalho de teclado "⌘K" (trailing, apenas quando vazio)
- Dropdown de resultados (portal, ao digitar)

#### Especificação Visual

| Atributo       | Valor / Token                               |
|----------------|---------------------------------------------|
| Height         | 32px                                        |
| Background     | `rgba(255,255,255,0.06)`                    |
| Border         | `1px solid color-sidebar-border`            |
| Border radius  | `radius-md` (6px)                           |
| Padding H      | `spacing-3` (12px)                          |
| Ícone color    | `color-sidebar-text-muted`                  |
| Texto color    | `color-sidebar-text-primary`                |
| Placeholder    | `color-sidebar-text-muted`, "Buscar..."     |
| Focus border   | `rgba(255,255,255,0.20)`                    |
| Focus bg       | `rgba(255,255,255,0.10)`                    |
| Kbd badge      | `text-xs`, bg `rgba(255,255,255,0.08)`, `radius-xs`, `px-1 py-0.5` |
| Dropdown bg    | `color-bg-elevated`                         |
| Dropdown shadow| `shadow-xl`                                 |
| Dropdown radius| `radius-lg` (8px)                           |
| Dropdown width | 360px                                       |
| Dropdown z     | 60                                          |

#### Micro-interação
- **Focus:** border e bg iluminam, kbd badge desaparece com `opacity 1→0`
- **Dropdown enter:** `opacity 0→1, translateY(-4px)→0` — `duration-normal` — `ease-out`
- **Resultado hover:** bg `color-bg-subtle` — `duration-instant`

---

### NavLink

**Propósito:** Item de navegação na sidebar. Orienta o usuário e indica seção ativa.
**Localização:** Sidebar — lista de seções e links de suporte.

#### Anatomia
- Container (link clicável, full-width)
- Color dot (6px, cor hex da Section)
- Label (nome da seção)
- Chevron (sub-itens — rotaciona ao expandir)
- Badge de contagem (opcional)

#### Especificação Visual

| Atributo     | Valor / Token                           |
|--------------|-----------------------------------------|
| Height       | 32px                                    |
| Border radius| `radius-md` (6px)                       |
| Padding H    | `spacing-3` (12px)                      |
| Dot size     | 6px × 6px, `radius-full`               |
| Dot margin-r | `spacing-2` (8px)                       |
| Label font   | `text-sm` (13px), `weight-medium`       |
| Label color  | `color-sidebar-text-secondary`          |
| Chevron      | 14px, `color-sidebar-text-muted`        |
| Badge        | `text-xs`, bg `rgba(255,255,255,0.08)` |

#### Estados

| Estado  | Background               | Label color                      |
|---------|--------------------------|----------------------------------|
| Default | transparent              | `color-sidebar-text-secondary`   |
| Hover   | `color-sidebar-bg-hover` | `color-sidebar-text-primary`     |
| Active  | `color-sidebar-bg-active`| `color-sidebar-text-primary`     |
| Focus   | `color-sidebar-bg-hover` | `color-sidebar-text-primary`     |

#### Micro-interação
- **Hover bg:** — `duration-fast` (100ms) — `ease-in-out`
- **Chevron expand:** `rotate 0→90deg` — `duration-normal` — `ease-spring`
- **Sub-itens accordion:** CSS Grid rows trick `grid-rows: 0fr → 1fr` — `duration-normal` — `ease-out`

---

### SectionCard

**Propósito:** Card visual de seção na Hub Home. Identidade por cor. Convite à exploração.
**Localização:** `/` — Hub Home grid.

#### Anatomia
- Container (card link)
- Color bar (4px borda superior, cor do `Section.color`)
- Body
  - Color dot (8px, cor da seção)
  - Título da seção
  - Descrição (2 linhas max, ellipsis)
- Footer (contagem de sub-itens + StatusBadge)

#### Especificação Visual

| Atributo      | Valor / Token                                        |
|---------------|------------------------------------------------------|
| Width         | `minmax(280px, 1fr)` em grid auto-fill               |
| Min-height    | 140px                                                |
| Background    | `color-bg-default`                                   |
| Border        | `1px solid color-border-default`                     |
| Border radius | `radius-lg` (8px)                                    |
| Shadow default| `shadow-sm`                                          |
| Shadow hover  | `shadow-md`                                          |
| Color bar     | 4px top border, `Section.color`                      |
| Padding       | `spacing-5` (20px)                                   |
| Dot size      | 8px, `Section.color`, `mr spacing-2`                |
| Título font   | `text-base` (14px), `weight-semibold`                |
| Desc font     | `text-sm` (13px), `color-text-secondary`             |
| Desc clamp    | 2 linhas (`line-clamp-2`)                            |
| Footer mt     | `spacing-4`, `pt spacing-3`, `border-top color-border-muted` |
| Count font    | `text-xs` (12px), `color-text-tertiary`              |

#### Micro-interação
- **Hover:** `shadow-sm → shadow-md, translateY(-1px)` — `duration-fast` (100ms) — `ease-out`
- **Click:** `scale(0.99)` — `duration-instant` (50ms) — `ease-in`
- **Page enter (stagger):** `opacity 0→1, translateY(8px)→0`, delay `index × 40ms` — `duration-normal` — `ease-out`

---

### SectionCardSkeleton

**Propósito:** Placeholder para SectionCard durante carregamento.
**Localização:** Hub Home loading state.

Replica a estrutura do SectionCard com blocos skeleton:
- Color bar top: skeleton `4px × 100%`, border-radius 0
- Dot: skeleton `8px circle`
- Título: skeleton `140px × 14px`, `radius-sm`
- Desc linha 1: skeleton `100% × 12px`, `radius-sm`
- Desc linha 2: skeleton `60% × 12px`, `radius-sm`
- Footer: skeleton `80px × 10px`, `radius-sm`

Renderizar 6 cards por padrão (preenche a primeira linha de grid de forma realista).

---

### SubItemAccordion

**Propósito:** Item de sub-conteúdo expansível na página de seção. Título sempre visível; conteúdo sob demanda.
**Localização:** `/sections/[slug]`

#### Anatomia
- Header (trigger clicável)
  - Ícone de tipo (FileText ou ExternalLink, 16px)
  - Título do sub-item
  - Chevron (alinhado à direita, rotaciona ao expandir)
- Body (expansível)
  - SubItemDocument ou SubItemLink

#### Especificação Visual

| Atributo       | Valor / Token                                  |
|----------------|------------------------------------------------|
| Header height  | 44px                                           |
| Header padding | `spacing-4` H / `spacing-3` V                 |
| Header bg      | `color-bg-default`                             |
| Header radius  | `radius-lg` (8px) quando fechado              |
| Border         | `1px solid color-border-default`               |
| Título font    | `text-base` (14px), `weight-medium`            |
| Ícone tipo     | 16px, `color-text-tertiary`, `mr spacing-3`    |
| Chevron        | 16px, `color-text-tertiary`                    |
| Body bg        | `color-bg-subtle`                              |
| Body padding   | `spacing-5` (20px)                             |
| Body radius    | `0 0 radius-lg radius-lg`                      |
| Body border    | `0 1px 1px 1px color-border-default`           |
| Gap entre itens| `spacing-2` (8px)                              |

#### Estados

| Estado  | Header bg          | Border                  |
|---------|--------------------|-------------------------|
| Closed  | `color-bg-default` | `color-border-default`  |
| Hover   | `color-bg-subtle`  | `color-border-strong`   |
| Open    | `color-bg-subtle`  | `color-border-focus`    |

#### Micro-interação
- **Body expand:** CSS Grid rows `grid-rows: 0fr → 1fr` — `duration-normal` (200ms) — `ease-spring`
- **Chevron:** `rotate 0→90deg` — `duration-normal` — `ease-spring`
- **Header bg:** instantâneo na troca fechado/aberto

---

### SubItemDocument

**Propósito:** Conteúdo Markdown renderizado dentro do SubItemAccordion (type = "document").
**Localização:** Body do SubItemAccordion.

#### Estilos de Markdown

| Elemento    | Especificação                                                                      |
|-------------|------------------------------------------------------------------------------------|
| h1          | `text-2xl`, `weight-bold`, `color-text-primary`, `mt-6 mb-4`                      |
| h2          | `text-xl`, `weight-semibold`, `color-text-primary`, `mt-5 mb-3`                   |
| h3          | `text-lg`, `weight-semibold`, `color-text-primary`, `mt-4 mb-2`                   |
| p           | `text-base`, `color-text-primary`, `mb-3`, `line-height: 1.7`                     |
| a           | `color-text-brand`, underline, hover `color-brand-600`                            |
| code inline | `font-mono`, `text-sm`, bg `color-bg-muted`, `px-1.5 py-0.5`, `radius-xs`        |
| code block  | `font-mono`, `text-sm`, bg `#1E1E2E`, color `#CDD6F4`, `p-4`, `radius-md`, `overflow-x-auto` |
| ul/ol       | `pl-5 mb-3`, `gap spacing-1`                                                      |
| li          | `text-base`, `color-text-primary`                                                 |
| blockquote  | border-left 4px `color-brand-300`, `pl-4`, `color-text-secondary`, italic         |
| hr          | `color-border-muted`, `my-6`                                                      |
| table       | `w-full`, border-collapse, border `color-border-default`                          |
| th          | `text-sm weight-semibold`, bg `color-bg-subtle`, `p-3`, border                   |
| td          | `text-sm`, `p-3`, border `color-border-default`                                   |
| img         | `max-w-full`, `radius-md`, `my-4`                                                 |

---

### SubItemLink

**Propósito:** Item de link externo dentro do SubItemAccordion (type = "external_link").
**Localização:** Body do SubItemAccordion.

#### Anatomia
- Container (link `<a>` clicável)
- Ícone ExternalLink (16px, `color-text-brand`)
- Título / URL do link

#### Especificação Visual

| Atributo     | Valor / Token                                    |
|--------------|--------------------------------------------------|
| Padding      | `spacing-3` (12px) todos os lados               |
| Background   | `color-bg-default`                               |
| Border       | `1px solid color-border-default`                 |
| Border radius| `radius-md` (6px)                                |
| Ícone        | ExternalLink 16px, `color-text-brand`, `mr spacing-2` |
| Texto        | `text-base` (14px), `weight-medium`, `color-text-brand` |
| Hover bg     | `color-brand-50`                                 |
| Hover border | `color-brand-200`                                |
| Target/rel   | `target="_blank" rel="noopener noreferrer"`      |

#### Micro-interação
- **Hover:** bg + border mudam — `duration-fast` (100ms) — `ease-in-out`
- **Ícone hover:** `translateX(2px)` — `duration-fast` — `ease-out`

---

### SubItemSkeleton

**Propósito:** Placeholder durante carregamento da lista de sub-itens.
**Localização:** `/sections/[slug]` loading state.

Replica o header do SubItemAccordion:
- Ícone tipo: skeleton `16px circle`
- Título: skeleton `200px × 14px`, `radius-sm`
- Chevron: skeleton `16px × 16px`, `radius-sm`

Renderizar 4 skeletons por padrão.

---

### SearchResultItem

**Propósito:** Item de resultado de busca com contexto visual rico.
**Localização:** `/search`, dropdown inline da SearchBar.

#### Anatomia
- Container (link para a página)
- Ícone tipo (16px — FileText ou ExternalLink)
- Conteúdo
  - Título (com highlight do termo buscado)
  - Snippet do conteúdo (2 linhas, com highlight)
- Badge da seção (cor identificadora)
- Indicador de tipo (badge neutral)

#### Especificação Visual

| Atributo      | Valor / Token                                      |
|---------------|----------------------------------------------------|
| Padding       | `spacing-3` H / `spacing-3` V                     |
| Border radius | `radius-md` (6px)                                  |
| Gap ícone     | `spacing-3` (12px)                                 |
| Ícone         | 16px, `color-text-secondary`                       |
| Título font   | `text-base` (14px), `weight-medium`                |
| Snippet font  | `text-sm` (13px), `color-text-secondary`           |
| Snippet clamp | 2 linhas (`line-clamp-2`)                          |
| Highlight bg  | `color-brand-100`                                  |
| Highlight text| `color-brand-700`                                  |
| Badge seção   | StatusBadge `brand`, cor da seção como dot         |
| Hover bg      | `color-bg-subtle`                                  |
| Border bottom | `1px solid color-border-muted`                     |

---

### SectionForm

**Propósito:** Formulário unificado de criação e edição de seção.
**Localização:** `/cms/sections/new` e `/cms/sections/[id]`.

#### Anatomia
- Page header (título contextual + breadcrumb)
- Form container
  - Input: Nome *
  - Input: Slug (auto-gerado a partir do nome, editável)
  - ColorPicker: Cor identificadora *
  - Textarea: Descrição
  - Select: Status (active / inactive)
  - Input: Ordem de exibição (número)
- Seção de sub-itens (somente em modo edição)
  - Lista de SubItemListItemCms
  - Botão "Adicionar Sub-item"
- Footer de ações
  - Botão "Cancelar" (ghost)
  - Botão "Salvar" (primary)

#### Especificação Visual

| Atributo     | Valor / Token                              |
|--------------|--------------------------------------------|
| Form max-w   | 720px                                      |
| Form bg      | `color-bg-default`                         |
| Form border  | `1px solid color-border-default`           |
| Form radius  | `radius-lg` (8px)                          |
| Form padding | `spacing-6` (24px)                         |
| Field gap    | `spacing-5` (20px)                         |
| Section gap  | `spacing-8` (32px)                         |
| Footer padding| `spacing-4` top, `border-top color-border-muted` |

---

### ColorPicker

**Propósito:** Seleção de cor identificadora para seções.
**Localização:** SectionForm.

#### Anatomia
- Label
- Grid de swatches (paleta predefinida)
- Input hex manual
- Swatch selecionado exibe checkmark overlay

#### Especificação Visual

| Atributo      | Valor / Token                              |
|---------------|--------------------------------------------|
| Grid colunas  | 10 swatches por linha                      |
| Swatch size   | 24px × 24px                                |
| Swatch radius | `radius-sm` (4px)                          |
| Swatch gap    | `spacing-1.5` (6px)                        |
| Swatch select | ring 2px white + ring-offset 1px brand     |
| Checkmark     | Check 12px, white                          |
| Input hex     | Input sm, width 96px, `font-mono`          |

Paleta predefinida sugerida (16 cores): `#EF4444`, `#F97316`, `#EAB308`, `#22C55E`, `#10B981`, `#14B8A6`, `#06B6D4`, `#3B82F6`, `#6366F1`, `#8B5CF6`, `#A855F7`, `#EC4899`, `#F43F5E`, `#64748B`, `#6B7280`, `#374151`

---

### MarkdownEditor

**Propósito:** Editor visual de Markdown com toolbar. Wrapper de `@uiw/react-md-editor`.
**Localização:** SubItemForm, quando type = "document".

#### Anatomia
- Toolbar (botões de formatação: bold, italic, heading, link, code, list, etc.)
- Editor pane (escrita, `font-mono`)
- Preview pane (renderização, split view ou tab view)

#### Especificação Visual

| Atributo       | Valor / Token                            |
|----------------|------------------------------------------|
| Height mínima  | 400px                                    |
| Border         | `1px solid color-border-default`         |
| Border radius  | `radius-md` (6px)                        |
| Toolbar bg     | `color-bg-subtle`                        |
| Toolbar border | `1px solid color-border-default` (bottom)|
| Toolbar height | 40px                                     |
| Editor bg      | `color-bg-default`                       |
| Editor font    | `font-mono`, `text-sm` (13px)            |
| Preview bg     | `color-bg-subtle`                        |
| Preview font   | `font-sans`, `text-base` (14px)          |
| Toolbar btn    | icon-only ghost 28px                     |

---

### SubItemForm

**Propósito:** Formulário unificado de criação e edição de sub-item com campo condicional por tipo.
**Localização:** `/cms/sub-items/new` e `/cms/sub-items/[id]`.

#### Anatomia
- Page header (título contextual + breadcrumb)
- Form container
  - Input: Título *
  - Select: Tipo (document | external_link) *
  - [Condicional por tipo]:
    - Se `document` → MarkdownEditor: Conteúdo
    - Se `external_link` → Input: URL *
  - Input: Ordem de exibição (número)
  - Select: Seção pai *
- Footer de ações (Cancelar + Salvar)

#### Especificação Visual
Idêntica ao SectionForm (max-width 720px, mesmos tokens de form).

#### Micro-interação
- **Troca de tipo:** conteúdo condicional entra com `opacity 0→1` — `duration-normal` — `ease-out`

---

### SectionListItem (CMS)

**Propósito:** Item de lista de seção no CMS Dashboard com ações administrativas inline.
**Localização:** `/cms` — lista de seções.

#### Anatomia
- Color dot (8px, cor da seção)
- Conteúdo central
  - Nome da seção (título)
  - Slug (subtítulo, font-mono)
  - Contagem de sub-itens
- StatusBadge (active/inactive)
- Ações (sempre visível: dropdown trigger; hover-reveal: Editar + ReorderControls)

#### Especificação Visual

| Atributo     | Valor / Token                                |
|--------------|----------------------------------------------|
| Height       | 56px                                         |
| Padding      | `spacing-4` H / `spacing-3` V               |
| Border bottom| `1px solid color-border-muted`               |
| Background   | `color-bg-default`                           |
| Hover bg     | `color-bg-subtle`                            |
| Dot size     | 8px, `radius-full`, `mr spacing-3`           |
| Nome font    | `text-base` (14px), `weight-medium`          |
| Slug font    | `font-mono`, `text-xs` (12px), `color-text-tertiary` |
| Count font   | `text-xs` (12px), `color-text-secondary`     |

#### Micro-interação
- **Ações hover-reveal:** botão Editar + ReorderControls → `opacity 0→1` — `duration-fast`
- **Row hover:** bg — `duration-fast` — `ease-in-out`

---

### SubItemListItemCms

**Propósito:** Item de sub-item dentro do editor de seção no CMS.
**Localização:** SectionForm (modo edição).

#### Anatomia
- Ícone tipo (FileText / ExternalLink, 14px)
- Título
- Badge de tipo (document / external_link)
- ReorderControls (↑↓)
- Ações (Editar, Deletar)

#### Especificação Visual

| Atributo    | Valor / Token                          |
|-------------|----------------------------------------|
| Height      | 40px                                   |
| Padding     | `spacing-3` H / `spacing-2` V         |
| Border      | `1px solid color-border-muted`         |
| Border radius | `radius-md` (6px)                    |
| Background  | `color-bg-subtle`                      |
| Margin-b    | `spacing-1.5` (6px)                    |
| Título font | `text-sm` (13px), `weight-medium`      |
| Ícone tipo  | 14px, `color-text-secondary`           |
| Hover bg    | `color-bg-default`                     |

---

### ReorderControls

**Propósito:** Botões compactos ↑↓ para reordenar itens de lista.
**Localização:** SectionListItem CMS, SubItemListItemCms.

#### Anatomia
- Botão ↑ (ChevronUp, icon-only ghost xs)
- Botão ↓ (ChevronDown, icon-only ghost xs)

#### Especificação Visual

| Atributo    | Valor / Token                        |
|-------------|--------------------------------------|
| Btn size    | 24px × 24px                          |
| Border radius | `radius-sm` (4px)                  |
| Ícone       | 14px                                 |
| Gap entre   | `spacing-0.5` (2px)                  |
| Btn default | ghost transparent                    |
| Btn hover   | `color-bg-subtle`                    |
| Btn disabled| `opacity: 0.3`                       |

Regra de disabled: primeiro item → ↑ disabled; último item → ↓ disabled.

---

## 6. 🖥️ Layout das Telas

---

### Hub Home — `/`

**Propósito:** Ponto de entrada da aplicação. Visão geral de todas as seções ativas com identidade visual por cor.
**Tipo de usuário:** Todos os usuários (leitura pública interna)
**Estratégia de renderização:** SSR (seções são dados públicos internos, SEO friendly)

#### Por que esta tela existe
É o hub central de navegação visual. O grid de cards com color bar comunica identidade de cada seção em um único olhar, permitindo scanning muito mais rápido que uma lista plana. A sidebar grafite ancora o contexto global enquanto o canvas branco entrega foco no conteúdo.

#### Estrutura de Layout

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
│  ● Seção C                    │                             │
│                               │                             │
│  ── Administração ──          │                             │
│  ⚙ CMS                        │                             │
└────────────────────────────────────────────────────────────┘
```

#### Hierarquia Visual
1. **Logo** — ancora a identidade e orientação do produto
2. **SearchBar** — ação de maior frequência para usuários recorrentes
3. **NavLinks** — orientação espacial (qual seção está ativa)
4. **Grid de cards** — conteúdo primário; cor imediata por seção

#### Zonas / Regiões

##### Zona: Sidebar
- **Posição:** esquerda, 240px fixo, `height: 100vh`
- **Componentes:** Logo text, SearchBar, lista de NavLink, NavLink CMS
- **Background:** `--color-sidebar-bg` (`#1D1E2B`)
- **Padding:** `spacing-3` horizontal
- **Comportamento:** Fixo — não rola com o conteúdo

##### Zona: Content Area
- **Posição:** direita do sidebar, fluid, scroll vertical
- **Background:** `color-bg-canvas` (`#F8F9FB`)
- **Padding:** `spacing-8` (32px) todos os lados
- **Comportamento:** Rola verticalmente

##### Zona: Page Header
- **Componentes:** `<h1>` "Knowledge Hub", subtítulo com contagem de seções ativas
- **H1:** `text-2xl`, `weight-bold`, `color-text-primary`, `letter-spacing-tight`
- **Subtitle:** `text-base`, `color-text-secondary`
- **Margin-bottom:** `spacing-8` (32px)

##### Zona: Section Grid
- **Componente:** SectionCard
- **Grid:** `grid-cols-[repeat(auto-fill,minmax(280px,1fr))]`, `gap: spacing-4` (16px)
- **Filtro:** somente `Section.status === "active"`
- **Ordem:** `Section.displayOrder` ascendente

#### Estados da Tela

**Vazio (Empty State):**
EmptyState com ícone `BookOpen` (48px), título "Nenhuma seção disponível", descrição "As seções do Knowledge Hub aparecerão aqui quando estiverem ativas.", CTA Button secondary "Ir para o CMS" → `/cms`.

**Carregamento (Loading State):**
Grid com 6 SectionCardSkeleton com animação shimmer. Page Header: skeleton `180px × 24px` (H1) + skeleton `120px × 14px` (subtitle).

**Erro:**
ErrorState banner abaixo do Page Header: "Não foi possível carregar as seções" + botão "Tentar novamente".

**Populado:**
Grid de SectionCards com stagger de entrada (`delay: index × 40ms`, `opacity 0→1, translateY(8px)→0`).

#### Micro-interações da Tela
- Cards entram com stagger animado ao montar
- Hover em card: shadow eleva + `translateY(-1px)`
- Click navega para `/sections/[slug]` com page transition fade

#### Acessibilidade
- `<main>` envolve o content area; `<nav aria-label="Navegação principal">` envolve a sidebar
- Grid de cards: cada card é `<a href>` com texto completo acessível
- Skip link "Pular para o conteúdo" como primeiro elemento do DOM
- Contraste H1 `#111827` sobre canvas `#F8F9FB`: ratio 16.9:1 ✅

---

### Seção Interna — `/sections/[slug]`

**Propósito:** Exibir e explorar todos os sub-itens de uma seção específica via accordion.
**Tipo de usuário:** Todos os usuários (leitura)
**Estratégia de renderização:** SSR

#### Por que esta tela existe
Agrupa o conteúdo de uma seção de forma hierárquica e escaneável. O accordion mantém todos os títulos visíveis por padrão, permitindo que o usuário faça scanning antes de expandir o conteúdo que importa — evitando o problema de "scroll cego" de páginas longas.

#### Estrutura de Layout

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

#### Zonas / Regiões

##### Zona: Breadcrumb
- **Componentes:** `<nav aria-label="breadcrumb">`, links "Hub → [Nome da Seção]"
- **Font:** `text-sm`, `color-text-secondary`
- **Margin-bottom:** `spacing-4` (16px)

##### Zona: Section Header
- **Componentes:** Color dot 10px + H1 (`text-2xl bold`) + StatusBadge
- **Descrição:** `text-base`, `color-text-secondary`
- **Margin-bottom:** `spacing-8` (32px)

##### Zona: Sub-items List
- **Componente:** SubItemAccordion
- **Gap:** `spacing-2` (8px) entre itens
- **Ordem:** `SubItem.displayOrder` ascendente
- **Todos fechados** por padrão ao carregar

#### Estados da Tela

**Vazio (Empty State):**
EmptyState ícone `FileText`, título "Nenhum conteúdo ainda", descrição "Esta seção não possui sub-itens publicados.", CTA "Gerenciar no CMS" (condicional, apenas para rotas de admin autenticadas).

**Carregamento (Loading State):**
Section Header skeleton (dot 10px + bloco `160px × 24px`) + 4 SubItemSkeleton.

**Erro:**
ErrorState banner "Seção não encontrada ou erro ao carregar" + botão "Voltar ao Hub" → `/`.

**Populado:**
Lista de accordions fechados. Click expande com animação height.

#### Micro-interações da Tela
- Accordion expand: `grid-rows 0fr→1fr` + chevron rotate
- SubItemLink hover: `translateX(2px)` no ícone ExternalLink
- Breadcrumb links: `color-text-secondary → color-text-brand` no hover

#### Acessibilidade
- Cada SubItemAccordion usa `<button aria-expanded="true/false">` no header
- `aria-controls` aponta para o `id` do body do accordion
- Tab → foca header; Enter/Space → toggle; conteúdo do body focável quando expandido
- `<h1>` é o nome da seção; sub-itens usam `<h2>`

---

### Busca — `/search`

**Propósito:** Resultados de busca global com contexto, snippets e highlight de termos.
**Tipo de usuário:** Todos os usuários
**Estratégia de renderização:** CSR (busca client-side com TanStack Query + debounce)

#### Por que esta tela existe
Quando o usuário quer encontrar conteúdo específico sem navegar por seções. Complementa o dropdown inline da sidebar (resultados rápidos) com uma view dedicada de resultados mais ricos, filtráveis e linkáveis.

#### Estrutura de Layout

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

#### Zonas / Regiões

##### Zona: Search Header
- **H1:** "Resultados para: '[query]'" — `text-xl`, `weight-semibold`
- **Contagem:** `text-sm`, `color-text-secondary` — `N resultado(s) encontrado(s)`
- **Margin-bottom:** `spacing-6` (24px)

##### Zona: Filtros Rápidos
- **Componente:** Tags interativas — "Tudo", "Documentos", "Links", por seção
- **Selecionado:** background `color-brand-100`, border `color-brand-200`, texto `color-text-brand`
- **Não selecionado:** Tag padrão
- **Margin-bottom:** `spacing-4` (16px)

##### Zona: Results List
- **Componente:** SearchResultItem (lista vertical)
- **Container:** `border color-border-default`, `radius-lg`, `overflow-hidden`
- **Sem gap:** bordas entre items fazem separação

#### Estados da Tela

**Vazio (Empty State):**
EmptyState ícone `Search`, título "Nenhum resultado encontrado", descrição "Tente palavras diferentes ou verifique a ortografia."

**Carregamento (Loading State):**
4 SearchResultItem skeleton (linha ícone 16px + 2 linhas de texto `text-sm`).

**Erro:**
ErrorState banner com retry.

**Populado:**
Lista de SearchResultItems com highlight no termo buscado, stagger de entrada.

#### Micro-interações da Tela
- Resultados entram com fade stagger — `duration-fast` por item, delay `index × 30ms`
- Item hover: bg `color-bg-subtle` — `duration-instant`
- Highlight: `background: color-brand-100` no `<mark>` (sem animação)

#### Acessibilidade
- `<h1>` com a query exata incluída
- `role="list"` na lista de resultados
- Cada item é `<a>` com texto completo para screen readers
- `aria-live="polite"` no container de resultados (anuncia atualizações ao digitar)

---

### CMS Dashboard — `/cms`

**Propósito:** Painel de gerenciamento de seções. Lista com ações de criação, edição, reordenação e arquivamento.
**Tipo de usuário:** Administradores / editores de conteúdo
**Estratégia de renderização:** CSR (dados de admin)

#### Por que esta tela existe
Ponto central de gestão do conteúdo. Diferente da home pública, mostra todas as seções (inclusive inativas) e expõe ações administrativas. A lista densa é intencional: quem administra precisa ver o inventário completo de uma vez.

#### Estrutura de Layout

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

#### Zonas / Regiões

##### Zona: CMS Header
- **H1:** "Seções" — `text-2xl`, `weight-bold`
- **Descrição:** `text-sm`, `color-text-secondary`
- **Btn "Nova Seção":** Button primary com ícone `Plus`, alinhado à direita
- **Layout:** `flex justify-between items-center`, `mb spacing-6`

##### Zona: Section List
- **Container:** `border color-border-default`, `radius-lg`, `overflow-hidden`
- **Componente:** SectionListItem (lista vertical)
- **Mostra:** todas as seções (active + inactive), ordenadas por `displayOrder`

#### Estados da Tela

**Vazio (Empty State):**
EmptyState ícone `Layers`, título "Nenhuma seção criada", descrição "Crie a primeira seção para começar a organizar o conhecimento da equipe.", CTA "Criar primeira seção" → `/cms/sections/new`.

**Carregamento (Loading State):**
3 linhas skeleton simulando SectionListItem: dot 8px + 2 linhas de texto + badge.

**Erro:**
ErrorState com retry.

**Populado:**
Lista de SectionListItem com ações hover-reveal.

#### Micro-interações da Tela
- Row hover: bg `color-bg-subtle`
- Ações extras (Editar + ReorderControls) aparecem no hover com `opacity 0→1`
- Deleção confirmada: item sai com `opacity 1→0 + height 0` — `duration-slow` (300ms)

#### Acessibilidade
- `role="list"` para a lista de seções
- Ações de cada item acessíveis por Tab (focam nos botões do item)
- Dialog de confirmação de deleção com focus trap

---

### CMS Editor de Seção — `/cms/sections/new` e `/cms/sections/[id]`

**Propósito:** Formulário unificado de criação e edição de seção. Contexto define título e comportamento de submit.
**Tipo de usuário:** Administradores
**Estratégia de renderização:** CSR

#### Por que esta tela existe
Unifica create/edit em uma única tela para consistência de UX e redução de duplicação. O formulário é idêntico — apenas o título da página e o comportamento pós-submit diferem (redirect para nova seção criada vs. permanecer na mesma).

#### Estrutura de Layout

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

#### Zonas / Regiões

##### Zona: Breadcrumb
- New: "CMS → Seções → Nova Seção"
- Edit: "CMS → Seções → [nome da seção]"

##### Zona: Form
- Componente: SectionForm, `max-width: 720px`, centralizado

##### Zona: Sub-items (somente edit)
- Título "Sub-itens" + botão "Adicionar" → `/cms/sub-items/new?sectionId=[id]`
- Lista de SubItemListItemCms com ReorderControls

##### Zona: Footer de Ações
- `sticky bottom-0`, `border-top color-border-muted`, `bg color-bg-default/80 backdrop-blur-sm`
- Botões: Cancelar (ghost) + Salvar (primary)

#### Estados da Tela

**Carregamento (edit):**
Skeleton do form: 5 campos skeleton empilhados com alturas realistas.

**Salvando:**
Botão Salvar em loading state (spinner 16px), form `pointer-events-none`, `opacity: 0.7`.

**Erro de validação:**
Campos com erro: border `color-error-border` + label `color-error-text` + helper text de erro abaixo.

**Sucesso:**
Toast success "Seção salva com sucesso" + redirect para `/cms` após 500ms.

#### Acessibilidade
- `<form aria-label="Formulário de seção">`
- Cada campo com `<label htmlFor>` associado
- Erros: `aria-describedby` apontando para id do helper text de erro
- Após submit inválido: foco vai para o primeiro campo com erro

---

### CMS Editor de Sub-item — `/cms/sub-items/new` e `/cms/sub-items/[id]`

**Propósito:** Formulário unificado de criação e edição de sub-item. Editor Markdown ou campo URL dependendo do tipo.
**Tipo de usuário:** Administradores
**Estratégia de renderização:** CSR

#### Por que esta tela existe
Centraliza a gestão de sub-itens com suporte ao tipo dinâmico. A decisão de manter numa tela própria (em vez de modal) é pela necessidade do MarkdownEditor de tela cheia — modais são insuficientes para editores de conteúdo longo.

#### Estrutura de Layout

Similar ao Editor de Seção com SubItemForm (max-width 720px). A diferença central é a presença do MarkdownEditor quando `type = "document"`, que ocupa largura total.

#### Zonas / Regiões

##### Zona: Breadcrumb
- New: "CMS → Sub-itens → Novo Sub-item"
- Edit: "CMS → Sub-itens → [título]"

##### Zona: Form
- Componente: SubItemForm
- Quando `type = "document"`: MarkdownEditor com split view

##### Zona: Footer
- Mesmo padrão do SectionForm (Cancelar + Salvar, sticky)

#### Estados da Tela

**Type toggle:**
Ao mudar Select de tipo, o campo condicional troca com `opacity 0→1` crossfade — `duration-normal`.

**Carregamento (edit):**
Skeleton do form. Se `type = "document"`: skeleton da toolbar (40px) + skeleton da área de texto (300px).

**Erro / Sucesso:**
Mesmo padrão do SectionForm.

#### Acessibilidade
- MarkdownEditor: `aria-label="Editor de conteúdo Markdown"` na textarea interna
- Troca de tipo: `aria-live="polite"` anuncia o novo campo exibido

---

### 404 — Not Found

**Propósito:** Comunicar que a rota não existe e orientar o usuário de volta à aplicação.
**Tipo de usuário:** Todos
**Estratégia de renderização:** Static

#### Estrutura de Layout

Layout full-page centralizado vertical e horizontalmente, sem sidebar (rota de erro fora do shell da aplicação):

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│                                                            │
│                        404                                 │
│                 Página não encontrada                      │
│        A página que você procura não existe ou            │
│                    foi movida.                             │
│                                                            │
│                 [ Voltar ao Hub ]                          │
│                                                            │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

#### Zonas / Regiões

##### Zona: 404 Content
- **Código "404":** `text-4xl` (36px), `weight-bold`, `color-text-tertiary`, `mb: spacing-2`
- **Título:** `text-xl` (20px), `weight-semibold`, `color-text-primary`, `mb: spacing-3`
- **Descrição:** `text-base`, `color-text-secondary`, `max-w: 320px`, text-center, `mb: spacing-6`
- **CTA:** Button primary "Voltar ao Hub" → `/`

#### Micro-interações da Tela
- Elementos entram em stagger com `opacity 0→1, translateY(8px)→0` — `duration-slow` — `ease-out`

#### Acessibilidade
- `<h1>` "Página não encontrada" (não o código 404)
- Sem trap de foco — navegação livre

---

## 7. 🔄 Padrões de Interação Globais

### Toasts (Notificações)

- **Posição:** `bottom-right`, `spacing-6` (24px) das bordas da viewport
- **Stack:** múltiplos toasts empilham verticalmente com `spacing-2` entre eles; mais recente no topo
- **Enter:** `translateX(calc(100% + 24px))→translateX(0), opacity 0→1` — `duration-slow` (300ms) — `ease-spring`
- **Exit:** `translateX(0)→translateX(calc(100% + 24px)), opacity 1→0` — `duration-normal` (200ms) — `ease-in`
- **Auto-dismiss:** 4000ms; pausado quando cursor está sobre o toast
- **Progress bar:** `width: 100%→0%` linear em 4000ms, `height: 2px`, cor semântica da variante
- **Z-index:** 999 (acima de modais em z: 50)

### Modals / Dialogs

- **Abertura:** focus trap ativado imediatamente; `body: overflow: hidden`
- **Primeiro foco:** primeiro elemento interativo dentro do dialog (geralmente o botão de ação primária ou o primeiro input)
- **Dismiss:** tecla Escape ou click no overlay fecha; body scroll retorna
- **Backdrop:** `color-bg-overlay` com `backdrop-filter: blur(2px)` opcional
- **Enter:** overlay e content animam simultaneamente (`duration-slow`, `ease-spring`)
- **Exit:** content sai primeiro, overlay logo depois (50ms delay) — `duration-normal`, `ease-in`
- **ARIA:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` apontando para o título do dialog

### Erros Globais

| Cenário | Tratamento |
|---|---|
| Erro de API 4xx | Toast error com mensagem específica ("Não autorizado", "Não encontrado") |
| Erro de API 5xx | Toast error + ErrorState banner inline na tela relevante |
| Erro de rede | Toast warning "Sem conexão — verifique sua internet" |
| Erro de validação de form | Inline (helper text vermelho por campo) — sem toast |
| Rota 404 | Tela 404 dedicada (fora do shell da aplicação) |
| Error boundary React | Fallback full-page com ErrorState + botão "Recarregar" |

### Padrão de Loading

| Cenário | Solução |
|---|---|
| Primeiro carregamento de dados de página | Skeleton (shape-preserving, shimmer) |
| Refetch / revalidação silenciosa | Spinner 16px no topo da lista ou badge "Atualizando..." |
| Submit de formulário | Botão em loading state (spinner 16px), form com `pointer-events-none` |
| Transição de página | Opcional: spinner no breadcrumb ou fade-out da página anterior |

**Regra:** Use Skeleton quando a shape do conteúdo é conhecida antecipadamente. Use Spinner quando a shape é dinâmica ou o tempo esperado é < 300ms.

### Hover States Globais

- **Timing:** `duration-fast` (100ms) para todos os hovers
- **Easing:** `ease-in-out`
- **Elevação de cards:** `shadow-sm → shadow-md` + `translateY(-1px)`
- **Links de texto:** cor muda para `color-text-brand`; underline aparece no hover
- **Botões:** background escurece um step na escala do token de cor
- **Itens de lista:** background → `color-bg-subtle`

### Focus States Globais

```css
:focus-visible {
  outline: 2px solid var(--color-border-focus); /* #5E6AD2 */
  outline-offset: 2px;
  border-radius: inherit;
}
```

- **Sempre visível** em navegação por teclado (`:focus-visible`, não `:focus`)
- **Nunca** remova o focus ring sem substituir por alternativa equivalente
- **Na sidebar (dark):** focus ring usa `rgba(129, 140, 248, 0.6)` (`color-sidebar-text-brand` com opacidade)

### Links Externos

- **Ícone:** `ExternalLink` (Lucide, 14px) à direita do texto
- **Target:** `target="_blank"`
- **Rel:** `rel="noopener noreferrer"`
- **Hover:** ícone `translateX(2px)` — `duration-fast` — `ease-out`
- **Cor:** `color-text-brand` com underline sutil
- **Acessibilidade:** `aria-label="[texto] (abre em nova aba)"` quando necessário para screen readers

---

## 8. ✅ Checklist de Validação

### Arquitetura de Informação
✅ IA projetada com base nas decisões confirmadas pelo usuário e princípios de UX
✅ Decisões de IA documentadas em cada tela (seção "Por que esta tela existe")
✅ Todas as funcionalidades do spec foram contempladas: seções, sub-itens, CMS create/edit, busca, 404

### Sistema de Design — Cores
✅ 8 tokens de sidebar dark documentados com nota de implementação
✅ 6 tokens de background da content area documentados
✅ Escala brand color completa (brand-50 a brand-900) documentada
✅ 6 tokens de texto documentados
✅ 4 tokens de borda documentados
✅ Cores semânticas completas (success, warning, error, info — 3 tokens cada = 12 tokens)

### Sistema de Design — Tipografia
✅ Fontes definidas: Inter + JetBrains Mono com fallbacks
✅ Escala de tamanhos: 8 steps (xs → 4xl) com rem, px e line-height
✅ Pesos: 400, 500, 600, 700 documentados
✅ Letter-spacing: tight, normal, wide documentados

### Sistema de Design — Outros Tokens
✅ Espaçamento: 19 valores (px até spacing-32)
✅ Raio de borda: 8 valores (none até full)
✅ Sombras: 7 elevações com rgba exatos + shadow-inner
✅ Animações: 5 durações + 6 easings com `cubic-bezier` exatos

### Componentes Primitivos
✅ Button (5 variantes: primary, secondary, ghost, danger, icon-only; todos os estados)
✅ Input (estados completos: default, hover, focus, filled, disabled, error, read-only)
✅ Textarea (com counter, estados, resize)
✅ Select (Radix UI, estados aberto/fechado, item selecionado com checkmark)
✅ Checkbox (com indeterminate, ease-spring no checkmark)
✅ Toggle/Switch (com thumb animation ease-spring)
✅ Badge/StatusBadge (7 variantes: active, inactive, warning, error, info, brand, neutral)
✅ Tag (com remove, animação de unmount)
✅ Tooltip (Radix UI, delay show, auto-flip)
✅ Dialog/Modal (Radix UI, focus trap, backdrop blur, ease-spring)
✅ Toast/Notification (4 tipos, progress bar, auto-dismiss com hover pause)
✅ Dropdown Menu (Radix UI, item destrutivo, separator, group label)
✅ Skeleton (shimmer animation com keyframe exato)
✅ Spinner/Loader (5 tamanhos, currentColor)
✅ Divider (horizontal, vertical, com label)
✅ EmptyState (com e sem CTA, 5 atributos)
✅ ErrorState (banner, border-left semântica, retry button)

### Componentes Compostos
✅ Sidebar (dark isolado, scroll interno, nota de implementação tsx)
✅ SearchBar (dark style, atalho ⌘K, dropdown inline)
✅ NavLink (dot de cor, accordion de sub-itens, todos os estados)
✅ SectionCard (color bar, hover elevation, stagger de entrada)
✅ SectionCardSkeleton (6 blocos, shimmer)
✅ SubItemAccordion (CSS Grid rows trick, chevron rotation, ease-spring)
✅ SubItemDocument (estilos de markdown completos: h1-h3, code block dark, table, blockquote)
✅ SubItemLink (target _blank, hover translateX no ícone)
✅ SubItemSkeleton (4 itens padrão)
✅ SearchResultItem (highlight brand-100/700, badge de seção, snippet clamp-2)
✅ SectionForm (create/edit unificado, campos completos)
✅ ColorPicker (16 swatches predefinidos, input hex, ring de seleção)
✅ MarkdownEditor (toolbar, split view, estilos por pane)
✅ SubItemForm (condicional por tipo: markdown vs. URL)
✅ SectionListItem CMS (hover-reveal actions, slug font-mono)
✅ SubItemListItemCms (badge de tipo, ReorderControls)
✅ ReorderControls (↑↓ disabled states para primeiro/último item)

### Telas
✅ Hub Home (`/`) — grid SSR, stagger, empty, loading, error
✅ Seção Interna (`/sections/[slug]`) — accordion SSR, breadcrumb, todos os estados
✅ Busca (`/search`) — filtros, snippets, highlight, aria-live
✅ CMS Dashboard (`/cms`) — lista administrativa, hover-reveal, deleção animada
✅ CMS Editor de Seção — form unificado, sticky footer, error validation focus
✅ CMS Editor de Sub-item — MarkdownEditor condicional, type toggle crossfade
✅ 404 — stagger de entrada, h1 correto, CTA de volta

### Padrões Globais
✅ Toast: posição, stack, enter/exit, progress bar, Z-index 999 documentados
✅ Modal: focus trap, dismiss, backdrop blur, Z-index 50, ARIA documentados
✅ Erros: 6 cenários mapeados com tratamento específico
✅ Loading: skeleton vs. spinner rule documentada
✅ Hover states: timing, easing, padrão de elevação documentados
✅ Focus ring: `:focus-visible`, 2px brand-500, variant dark para sidebar
✅ Links externos: ícone, target, rel, hover, aria-label

### Coesão e Qualidade
✅ Paleta consistente: todos os componentes referenciam tokens, nenhum valor hardcoded avulso
✅ Hierarquia tipográfica: text-xs → text-4xl aplicada sistematicamente
✅ Ritmo de espaçamento: grade de 4px respeitada em todos os componentes
✅ Border-radius sistemático: xs para tags → sm para inputs → md para botões → lg para cards → xl para modais
✅ Sombras proporcionais à elevação: none → sm → md → lg → xl
✅ Micro-interações: duration-instant para feedback imediato, duration-fast para hovers, duration-normal para transições, ease-spring para micro-feedback com personalidade
✅ Nota de implementação da sidebar dark (tema isolado, colorScheme, anti-padrão dark: evitado)

### Acessibilidade
✅ Focus ring definido e documentado (2px brand-500, outline-offset: 2px)
✅ ARIA roles documentados para cada tela (nav, main, list, dialog, button aria-expanded)
✅ Contraste verificado para pares críticos: texto primário `#111827` sobre canvas `#F8F9FB` → 16.9:1 ✅
✅ Skip link recomendado na Hub Home
✅ Links externos com `aria-label` "(abre em nova aba)" documentado
✅ aria-live="polite" na tela de busca documentado
✅ Focus management no submit inválido de formulários documentado
