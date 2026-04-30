# Seção Interna — `/sections/[slug]` (Refactor v2)

> **Status:** 🔄 refactor
> **Versão:** 2.0
> **Componentes globais usados:** Sidebar (modo contextual), SearchBar, NavLink, Breadcrumb, Badge, EmptyState, ErrorState, Skeleton

## Propósito

Página dedicada de uma seção/produto. O usuário encontra **todo o conteúdo de uma seção organizado por grupos semânticos** — Documentação, Repositórios, Design, System Design, Links Úteis, etc. — não como uma lista plana de acordeões misturados por tipo técnico.

## Por que esta tela foi redesenhada (decisão de IA)

A v1 usava um único `SubItemAccordion` para tudo, tratando documentos e links como itens equivalentes numa lista vertical. Isso falha porque:

1. **Links externos não precisam de acordeão** — um link é uma ação (abrir em nova aba), não um container de conteúdo. Envolve-lo em acordeão cria fricção desnecessária.
2. **Sem agrupamento semântico**, o usuário precisa ler TODOS os títulos para encontrar o repositório ou a documentação que busca.
3. A hierarquia `seção → lista plana` não comunica que uma seção pode ter **múltiplas dimensões** (docs, repos, design, etc.).

A nova IA: `seção → grupos nomeados → itens por tipo visual`. Cada grupo tem identidade própria. Documentos são acordeões. Links são linhas compactas clicáveis.

---

## Novo campo de dados: `group`

Esta tela depende de um campo `group?: string` no modelo `SubItem`. Este campo é opcional:
- Items com `group` definido → aparecem no grupo correspondente
- Items sem `group` → vão automaticamente para o grupo "Geral" (exibido por último)

**Grupos padrão sugeridos** (o CMS permite qualquer valor):
`"Documentação"` · `"Repositórios"` · `"Design"` · `"System Design"` · `"Links Úteis"` · `"Geral"`

**Mapeamento de ícones por grupo** (case-insensitive, fallback = `Folder`):
| Nome do grupo | Ícone Lucide |
|---|---|
| Documentação / Documentation | `FileText` |
| Repositórios / Repositorio / Repo | `GitBranch` |
| Design / Design System | `Layers` |
| System Design / Arquitetura | `Layout` |
| Links Úteis / Links | `Link2` |
| Geral / General | `Folder` |

---

## Estrutura de Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  SIDEBAR 240px (contextual)    │  CONTENT AREA (fluid)               │
│                                │  bg: --color-bg-canvas              │
│  ┌─ Logo ──────────────────┐   │  padding: spacing-8 (32px)          │
│  │  Team Hub               │   │  max-width: 800px  margin: 0 auto   │
│  └─────────────────────────┘   │                                     │
│  ┌─ SearchBar ─────────────┐   │  ┌─ BREADCRUMB ─────────────────┐   │
│  │  🔍 Buscar...      ⌘K  │   │  │  Hub  ›  Seção A             │   │
│  └─────────────────────────┘   │  └──────────────────────────────┘   │
│                                │                                     │
│  ── Seções ──                  │  ┌─ SECTION HEADER ──────────────┐  │
│  ● Seção A  ← ACTIVE (bold)    │  │  ●  Seção A         [active]  │  │
│    ├ 📄 Documentação ——————    │  │  "Descrição completa aqui"    │  │
│    ├ 🔗 Repositórios ——————    │  │  ────────────────────────────  │  │
│    └ 🔗 Links Úteis  ——————    │  │  📄 3 docs · 🔗 5 links       │  │
│  ● Seção B                     │  └──────────────────────────────┘  │
│  ● Seção C                     │                                     │
│                                │  ┌─ GROUP: Documentação ─────────┐  │
│  ── Administração ──            │  │  📄  Documentação         (3)  │  │
│  ⚙ CMS                         │  │  ────────────────────────────  │  │
│                                │  │  [▶  Doc 1                  ]  │  │
│                                │  │  [▶  Doc 2                  ]  │  │
│                                │  │  [▼  Doc 3 (expandido)      ]  │  │
│                                │  │     [conteúdo markdown...]     │  │
│                                │  └──────────────────────────────┘  │
│                                │                                     │
│                                │  ┌─ GROUP: Repositórios ─────────┐  │
│                                │  │  🔗  Repositórios         (2)  │  │
│                                │  │  ────────────────────────────  │  │
│                                │  │  ↗  meu-repo    github.com    │  │
│                                │  │  ↗  docs-repo   docs.io       │  │
│                                │  └──────────────────────────────┘  │
│                                │                                     │
│                                │  ┌─ GROUP: Links Úteis ──────────┐  │
│                                │  │  ...                           │  │
│                                │  └──────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────┘
```

**Content max-width:** 800px (ideal para leitura de documentação)
**Content padding:** `spacing-8` (32px) horizontal + `spacing-6` (24px) vertical

---

## Hierarquia Visual

1. **Section Header** — identidade da seção (maior elemento, ancora o contexto)
2. **Group Headers** — orientação semântica (onde estou dentro da seção)
3. **Items** — conteúdo acessível (o que preciso encontrar)

A leitura é top-to-bottom, como um documento bem estruturado.

---

## Sidebar: Modo Contextual

Quando em `/sections/[slug]`, a sidebar muda seu comportamento:

**Seção atual:**
- NavLink da seção atual → `weight-semibold`, `color-sidebar-text-primary` (mais brilhante), estado `active`
- Sub-itens de navegação aparecem abaixo da seção ativa, indentados (`padding-left: spacing-5`)

**Sub-navegação por grupos:**
- Cada grupo da seção atual aparece como anchor link na sidebar
- Font: `text-xs`, `color-sidebar-text-secondary`
- Ícone do grupo (16px) + nome do grupo + divider sutil
- Click: `scrollIntoView({ behavior: "smooth" })` para o grupo correspondente na content area
- **Não é navegação entre páginas** — é scroll anchor navigation

**Outras seções:**
- Aparecem normalmente como NavLinks, sem sub-itens expandidos

```
Sidebar estado contextual:
───────────────────
● Seção A           ← bold, active
  ├ 📄 Documentação  ← anchor link (text-xs)
  ├ 🔗 Repositórios  ← anchor link
  └ 🔗 Links Úteis   ← anchor link
● Seção B
● Seção C
───────────────────
⚙ CMS
```

---

## Zona: Breadcrumb

```
Hub  ›  Seção A
```

- `<nav aria-label="breadcrumb">`
- "Hub": `<a href="/">` — `text-sm`, `color-text-secondary`, hover: `color-text-brand`
- Separador `›`: `text-sm`, `color-text-tertiary`, `mx spacing-2`, `aria-hidden="true"`
- "Seção A": `text-sm`, `color-text-primary`, `font-weight-medium` (current page, não é link)
- `aria-current="page"` no item final
- `margin-bottom: spacing-4` (16px)

---

## Zona: Section Header

```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│   ●  Seção A                                       [active]   │
│                                                                │
│   Descrição completa da seção, podendo ir até duas linhas     │
│   com informação contextual sobre o escopo deste item.        │
│                                                                │
│   ────────────────────────────────────────────────────────    │
│                                                                │
│   📄 3 documentos  ·  🔗 5 links                              │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

**Spec visual:**
| Atributo | Valor / Token |
|---|---|
| Background | `--color-bg-default` |
| Border | `1px solid --color-border-default` |
| Border radius | `radius-lg` (8px) |
| Padding | `spacing-6` (24px) |
| Color dot | 10px, `Section.color`, `border-radius: full` |
| Título | `text-2xl`, `weight-bold`, `--color-text-primary`, `letter-spacing-tight` |
| Descrição | `text-base`, `--color-text-secondary`, `line-height: 1.6` |
| Stats | `text-sm`, `--color-text-tertiary` |
| Divider interno | `1px solid --color-border-muted`, `my spacing-4` |
| `margin-bottom` | `spacing-6` (24px) |

---

## Zona: Content Groups

Cada grupo é uma `<section>` com `id=[group-slug]` para o scroll anchor.

### Group Header

```
┌────────────────────────────────────────────────────────────────┐
│  [icon]  Nome do Grupo                              (N itens)  │
│  ──────────────────────────────────────────────────────────── │
└────────────────────────────────────────────────────────────────┘
```

| Atributo | Valor |
|---|---|
| Ícone | 16px, `--color-text-secondary` |
| Nome | `text-sm`, `weight-semibold`, `--color-text-primary` |
| Count | `text-xs`, `--color-text-tertiary`, entre parênteses |
| Divider | `1px solid --color-border-muted`, `mt spacing-2 mb spacing-3` |
| `margin-bottom grupos` | `spacing-6` (24px) entre grupos |
| `padding-top grupo` | `spacing-6` (24px) — espaço para o scroll anchor |

### Sub-item: Tipo `document` — SubItemAccordion (mantido da v1, contextualizado)

Acordeão com título + conteúdo markdown expansível. Comportamento idêntico à v1.

| Atributo | Valor |
|---|---|
| Header height | 44px |
| Header padding | `spacing-4` H · `spacing-3` V |
| Título | `text-sm` (14px), `weight-medium`, `--color-text-primary` |
| Ícone tipo | `FileText` 14px, `--color-text-tertiary`, `mr spacing-2` |
| Chevron | `ChevronRight` 14px, `--color-text-tertiary`, rotate 0→90° ao abrir |
| Body padding | `spacing-5` (20px) |
| Body bg | `--color-bg-subtle` |

**Micro-interação:**
- Body expand: CSS Grid `grid-rows: 0fr → 1fr`, `duration-normal` (200ms), `ease-spring`
- Chevron: `rotate 0→90deg`, `duration-normal`, `ease-spring`

### Sub-item: Tipo `link` — LinkRow (NOVO — substitui acordeão para links)

Links externos **nunca usam acordeão**. São linhas compactas clicáveis que abrem em nova aba.

```
┌─────────────────────────────────────────────────────────────┐
│  ↗  Título do Link                   github.com  [badge?]   │
└─────────────────────────────────────────────────────────────┘
```

| Atributo | Valor |
|---|---|
| Height | 44px |
| Padding | `spacing-4` H · 0 V |
| Background | `--color-bg-default` |
| Border | `1px solid --color-border-default` |
| Border radius | `radius-md` (6px) |
| Ícone | `ExternalLink` 14px, `--color-text-tertiary`, `mr spacing-3` |
| Título | `text-sm`, `weight-medium`, `--color-text-primary` |
| Domínio | `text-xs`, `--color-text-tertiary`, extraído da URL (ex: `github.com`) |
| Cursor | `pointer` |
| Click | `window.open(url, "_blank", "noopener,noreferrer")` |
| `gap entre links` | `spacing-2` (8px) |

**Estados:**
| Estado | Background | Ícone transform |
|---|---|---|
| Default | `--color-bg-default` | none |
| Hover | `--color-bg-subtle` | `translateX(2px)` no `ExternalLink` |
| Active | `--color-bg-muted` | none |

**Micro-interação:**
- Transition: `background`, `duration-fast` (100ms), `ease-out`
- Hover: bg muda suavemente + ícone desliza 2px para direita

---

## Estados da Tela

### Vazio (Empty State)

Situação: seção existe mas não tem sub-items.

- **Ícone:** `FileText` (Lucide), 48px, `--color-text-tertiary`
- **Título:** "Nenhum conteúdo ainda", `text-xl`, `weight-semibold`
- **Subtítulo:** "Esta seção ainda não tem itens. Adicione conteúdo no CMS."
- **CTA:** Button secondary "Gerenciar no CMS" → `/cms/sections/[id]`

### Carregamento (Loading State)

Skeleton mapeando a estrutura de conteúdo esperada:

1. **Section Header skeleton:**
   - Dot 10px (gray) + bloco `200px × 24px` (título) + badge `60px × 20px`
   - Bloco `400px × 16px` (desc linha 1) + `280px × 16px` (desc linha 2)
   - Stats: `120px × 12px`

2. **Group Header skeleton:** ícone `16px` + bloco `140px × 14px` + divider
3. **Item skeletons × 3** por grupo: `bloco 100% × 44px`, border-radius `radius-md`
4. **Segundo group skeleton** com 2 items

- **Animation:** `animate-pulse`, `background: --color-bg-muted`

### Erro 404

- Slug não encontrado → `notFound()` do Next.js → redireciona para página 404 global

### Erro API

- **Banner:** `ErrorState` no topo da content area (abaixo do breadcrumb)
- Background: `--color-error-bg`, text: `--color-error-text`, border: `--color-error-border`
- Texto: "Não foi possível carregar esta seção. Tente novamente."
- Botão primary: "Tentar novamente" (rerun query)
- Botão ghost: "Voltar ao Hub" → `/`

### Populado

- Breadcrumb visível no topo
- Section Header com identidade da seção
- Grupos ordenados por `group.displayOrder` ou por `SubItem.displayOrder` do primeiro item do grupo
- Dentro de cada grupo: items ordenados por `SubItem.displayOrder` ascendente
- Todos os acordeões fechados por padrão ao entrar na página

---

## Micro-interações da Tela

- **Page enter:** content area `opacity: 0→1`, `duration-normal` (200ms), `ease-out`
- **Section Header enter:** `translateY(8px→0) + opacity(0→1)`, `duration-normal`, delay 50ms
- **Groups stagger enter:** cada grupo entra com `delay: index * 100ms`, `translateY(6px→0) + opacity(0→1)`, `duration-slow` (300ms)
- **Breadcrumb hover:** "Hub" muda de `color-text-secondary` → `color-text-brand`, `duration-fast`
- **Accordion expand:** `grid-rows: 0fr→1fr`, `duration-normal` (200ms), `ease-spring`
- **Link row hover:** bg muda `duration-fast` (100ms) + `ExternalLink` translateX(2px)
- **Sidebar anchor scroll:** `scrollIntoView({ behavior: "smooth", block: "start" })`

---

## Acessibilidade

- **Landmarks:** `<nav aria-label="breadcrumb">`, `<main>`, cada grupo como `<section aria-labelledby="group-[slug]-heading">`
- **H1:** nome da seção, único na página
- **H2:** cada Group Header (`<h2 id="group-[slug]-heading">`)
- **SubItemAccordion:** `<button aria-expanded="true/false">`, `aria-controls` aponta para o body do accordion
- **LinkRow:** `<a target="_blank" rel="noopener noreferrer">`, `aria-label="Abrir [título] em nova aba"`
- **Ordem de foco:** Breadcrumb → Section Header (skip link) → Groups em ordem → cada item dentro do grupo
- **Skip link:** "Ir para o conteúdo" invisível até focus, salta para `<main>`
- **Contraste:** `--color-text-primary` / `--color-bg-default` = 14.6:1 ✅ · `--color-text-secondary` / `--color-bg-default` = 5.9:1 ✅ WCAG AA
- **Motion:** respeitar `prefers-reduced-motion` (desabilitar translateY + stagger)

---

## Dados e API

```typescript
// TanStack Query
useQuery({
  queryKey: ["section", slug],
  queryFn: () => apiFetch<SectionWithSubItems>(`/sections/slug/${slug}`),
});

// Endpoint: GET /api/sections/slug/:slug
// Response:
interface SectionWithSubItems {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  status: "active" | "inactive";
  displayOrder: number;
  subItems: SubItem[];
}

interface SubItem {
  id: string;
  title: string;
  type: "document" | "link";
  group?: string; // NOVO campo — null/undefined → aparece em "Geral"
  content?: string; // markdown — para type: "document"
  url?: string; // para type: "link"
  displayOrder: number;
  status: "active" | "inactive";
}
```

**Agrupamento no frontend:**

```typescript
// Agrupar sub-items por group field
const groupedItems = subItems
  .filter((item) => item.status === "active")
  .reduce((acc, item) => {
    const groupName = item.group || "Geral";
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(item);
    return acc;
  }, {} as Record<string, SubItem[]>);

// Ordenar grupos: "Geral" sempre por último
const orderedGroups = Object.keys(groupedItems).sort((a, b) => {
  if (a === "Geral") return 1;
  if (b === "Geral") return -1;
  // Ordenar pelo displayOrder do primeiro item do grupo
  return groupedItems[a][0].displayOrder - groupedItems[b][0].displayOrder;
});
```
