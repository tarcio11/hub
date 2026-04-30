# Stack e Arquitetura Técnica — Team Hub (Frontend)

## 1. Stack

| Camada                  | Tecnologia                       | Notas                                    |
| ----------------------- | -------------------------------- | ---------------------------------------- |
| Runtime                 | Node.js 20 LTS                   | Versão mínima obrigatória                |
| Framework               | Next.js (App Router, última LTS) | TypeScript strict mode                   |
| Linguagem               | TypeScript strict mode           |                                          |
| Estilização             | Tailwind CSS v4                  | Utility-first; compatível com RSC        |
| Design System           | Linear Design System + Radix UI  | Referência Figma + primitives acessíveis |
| Gerenciamento de Estado | Zustand v5                       | Stores por domínio                       |
| Data Fetching           | TanStack Query v5 (React Query)  | Cache, revalidação, invalidação seletiva |
| Forms                   | Zod                              | Validação client-side                    |
| Markdown (Leitura)      | react-markdown + rehype-sanitize | Renderização segura                      |
| Markdown (Editor)       | @uiw/react-md-editor             | Editor WYSIWYG para CMS                  |
| Ícones                  | Lucide Icons                     | Alinhado ao estilo Linear                |
| Tipografia              | Inter (sans-serif)               | Consistente com referência Linear        |
| Tema                    | Light mode fixo                  | Dark mode fora de escopo v1              |
| Deploy                  | Docker (standalone com SSR)      | Container separado; output: standalone   |

---

## 2. Estrutura de Diretórios

```
src/
├── app/
│   ├── layout.tsx                 ← RootLayout: sidebar + content area
│   ├── page.tsx                   ← Página inicial (grid de cards)
│   ├── not-found.tsx              ← Página 404 global
│   ├── error.tsx                  ← Error boundary global
│   ├── loading.tsx                ← Loading state global
│   ├── sections/
│   │   └── [slug]/
│   │       ├── page.tsx
│   │       ├── loading.tsx
│   │       └── error.tsx
│   ├── search/
│   │   └── page.tsx
│   └── cms/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── sections/
│       │   ├── new/page.tsx
│       │   └── [id]/page.tsx
│       └── sub-items/
│           ├── new/page.tsx
│           └── [id]/page.tsx
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── SearchBar.tsx
│   │   └── NavLink.tsx
│   ├── hub/
│   │   ├── SectionCard.tsx
│   │   ├── SectionGrid.tsx
│   │   └── SectionCardSkeleton.tsx
│   ├── sections/
│   │   ├── SubItemList.tsx
│   │   ├── SubItemDocument.tsx
│   │   ├── SubItemLink.tsx
│   │   └── SubItemSkeleton.tsx
│   ├── search/
│   │   ├── SearchResults.tsx
│   │   ├── SearchResultItem.tsx
│   │   └── SearchEmpty.tsx
│   ├── cms/
│   │   ├── SectionForm.tsx
│   │   ├── SectionList.tsx
│   │   ├── SectionListItem.tsx
│   │   ├── SubItemForm.tsx
│   │   ├── SubItemListCms.tsx
│   │   ├── SubItemListItemCms.tsx
│   │   ├── ReorderControls.tsx
│   │   ├── ColorPicker.tsx
│   │   ├── MarkdownEditor.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── StatusBadge.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Textarea.tsx
│       ├── Toast.tsx
│       ├── Dialog.tsx
│       ├── Dropdown.tsx
│       ├── Skeleton.tsx
│       └── EmptyState.tsx
├── lib/
│   ├── api.ts
│   ├── queries/
│   │   ├── sections.ts
│   │   ├── sub-items.ts
│   │   └── search.ts
│   └── utils/
│       ├── cn.ts                  ← clsx + twMerge
│       └── sanitize.ts            ← rehype-sanitize config
├── stores/
│   ├── sidebar.ts
│   └── search.ts
├── schemas/
│   ├── section.schema.ts
│   └── sub-item.schema.ts
└── types/
    ├── section.ts
    ├── sub-item.ts
    └── search.ts
```

---

## 3. Estratégias de Renderização

| Página             | Estratégia                                       | Justificativa                                                |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------ |
| `/`                | Server Component + client fetch (TanStack Query) | Skeleton imediato via RSC, dados via client para revalidação |
| `/sections/[slug]` | Server Component + client fetch                  | URL compartilhável precisa de SSR para SEO interno           |
| `/search`          | Client Component (CSR total)                     | Interatividade total: input + resultados dinâmicos           |
| `/cms/*`           | Client Component (CSR total)                     | Formulários interativos, mutations, estados locais           |
| `not-found.tsx`    | Static                                           | Sem dados dinâmicos                                          |

---

## 4. Contrato de API

### Interfaces TypeScript

```typescript
// src/types/section.ts
export interface Section {
  _id: string;
  name: string;
  slug: string;
  color: string;
  description: string | null;
  status: "active" | "inactive";
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SectionWithSubItems extends Section {
  subItems: SubItem[];
}

// src/types/sub-item.ts
export interface SubItem {
  _id: string;
  sectionId: string;
  title: string;
  type: "document" | "external_link";
  content: string | null;
  url: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

// src/types/search.ts
export interface SearchResult {
  _id: string;
  type: "section" | "sub_item";
  title: string;
  snippet: string | null;
  sectionId: string | null;
  sectionName: string;
  sectionSlug: string;
  subItemType: "document" | "external_link" | null;
  score: number;
}

// src/types/api.ts
export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
  field?: string;
}
```

### Cliente HTTP

```typescript
// src/lib/api.ts
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json();
    throw error; // ApiError
  }
  const json = await res.json();
  return json.data;
}
```

### Endpoints

| Página / Componente       | Método | Endpoint                 | Quando                                |
| ------------------------- | ------ | ------------------------ | ------------------------------------- |
| Sidebar (NavLinks)        | GET    | /api/sections            | Ao montar o layout (sections ativas)  |
| Página Inicial            | GET    | /api/sections            | Ao montar (sections ativas)           |
| Página de Seção           | GET    | /api/sections/slug/:slug | Ao montar com [slug]                  |
| Busca                     | GET    | /api/search?q=termo      | Ao digitar (debounce 300ms, ≥2 chars) |
| CMS — Painel              | GET    | /api/sections?status=all | Ao montar (todas as seções)           |
| CMS — Editar Seção        | GET    | /api/sections/:id        | Ao montar com [id]                    |
| CMS — Criar Seção         | POST   | /api/sections            | Ao submeter formulário                |
| CMS — Editar Seção        | PATCH  | /api/sections/:id        | Ao submeter formulário                |
| CMS — Status              | PATCH  | /api/sections/:id/status | Ao clicar "Inativar/Reativar"         |
| CMS — Reordenar Seções    | PUT    | /api/sections/reorder    | Ao clicar ↑/↓                         |
| CMS — Remover Seção       | DELETE | /api/sections/:id        | Ao confirmar remoção                  |
| CMS — Criar Sub-item      | POST   | /api/sub-items           | Ao submeter formulário                |
| CMS — Editar Sub-item     | PATCH  | /api/sub-items/:id       | Ao submeter formulário                |
| CMS — Reordenar Sub-itens | PUT    | /api/sub-items/reorder   | Ao clicar ↑/↓                         |
| CMS — Remover Sub-item    | DELETE | /api/sub-items/:id       | Ao confirmar remoção                  |

---

## 5. Gerenciamento de Estado

### TanStack Query (Server State)

```typescript
// src/lib/queries/config.ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minuto
      refetchOnWindowFocus: true,
      retry: 2,
      refetchOnReconnect: true,
    },
  },
});
```

**Query Keys:**

| Key                   | Endpoint                     | Usado por               |
| --------------------- | ---------------------------- | ----------------------- |
| `['sections']`        | GET /api/sections (active)   | Sidebar, Página Inicial |
| `['sections', 'all']` | GET /api/sections?status=all | CMS Painel              |
| `['section', slug]`   | GET /api/sections/slug/:slug | Página de Seção         |
| `['section', id]`     | GET /api/sections/:id        | CMS Editar Seção        |
| `['sub-item', id]`    | GET /api/sub-items/:id       | CMS Editar Sub-item     |
| `['search', q]`       | GET /api/search?q=...        | Busca                   |

**Invalidação de cache (após mutations):**

| Mutation            | Invalidar                                                                     |
| ------------------- | ----------------------------------------------------------------------------- |
| Criar seção         | `['sections']`, `['sections', 'all']`                                         |
| Editar seção        | `['sections']`, `['sections', 'all']`, `['section', slug]`, `['section', id]` |
| Alterar status      | `['sections']`, `['sections', 'all']`                                         |
| Remover seção       | `['sections']`, `['sections', 'all']`                                         |
| Reordenar seções    | `['sections']`, `['sections', 'all']`                                         |
| Criar sub-item      | `['section', sectionId]`, `['sections', 'all']`                               |
| Editar sub-item     | `['section', sectionId]`, `['sub-item', id]`                                  |
| Remover sub-item    | `['section', sectionId]`                                                      |
| Reordenar sub-itens | `['section', sectionId]`                                                      |

### Zustand (Client State)

```typescript
// src/stores/search.ts
interface SearchStore {
  query: string;
  setQuery: (q: string) => void;
  clearQuery: () => void;
}

// src/stores/sidebar.ts
interface SidebarStore {
  isCollapsed: boolean; // reservado para futuro
  activeSlug: string | null; // slug da seção ativa (derivado da rota)
  setActiveSlug: (slug: string | null) => void;
}
```

**Regra:** Dados do servidor NUNCA no Zustand — apenas no TanStack Query cache. Zustand é exclusivo para estado de UI local.

---

## 6. Mapa de Rotas

| Rota                               | Tipo    | Autenticação  | Descrição               |
| ---------------------------------- | ------- | ------------- | ----------------------- |
| `/`                                | Pública | Nenhuma       | Grid de cards de seções |
| `/sections/[slug]`                 | Pública | Nenhuma       | Página interna de seção |
| `/search`                          | Pública | Nenhuma       | Resultados de busca     |
| `/cms`                             | Pública | Nenhuma (MVP) | Painel CMS              |
| `/cms/sections/new`                | Pública | Nenhuma       | Criação de seção        |
| `/cms/sections/[id]`               | Pública | Nenhuma       | Edição de seção         |
| `/cms/sub-items/new?sectionId=xxx` | Pública | Nenhuma       | Criação de sub-item     |
| `/cms/sub-items/[id]`              | Pública | Nenhuma       | Edição de sub-item      |
