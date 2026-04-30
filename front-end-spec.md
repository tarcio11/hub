# Especificação Técnica — Team Hub (Frontend)

**Versão:** 1.0 | **Status:** Rascunho (Aguarda validação) | **Data:** 2026-04-29
**Input:** prd.md v1.0 com Decisões Técnicas (Etapa 05)
**Rounds de validação:** 0 / 3
**Escopo:** Frontend (Next.js App Router) — documento complementar ao `backend-spec.md`

---

## 1. Stack Definida (Frontend)

| Camada                  | Tecnologia                         | Notas                                                |
| ----------------------- | ---------------------------------- | ---------------------------------------------------- |
| Runtime                 | Node.js 20 LTS                     | Versão mínima obrigatória                            |
| Framework               | Next.js (App Router, última LTS)   | TypeScript strict mode                               |
| Linguagem               | TypeScript strict mode             |                                                      |
| Estilização             | Tailwind CSS v4                    | Utility-first; compatível com RSC                    |
| Design System           | Linear Design System + Radix UI    | Referência Figma + primitives acessíveis             |
| Gerenciamento de Estado | Zustand v5                         | Stores por domínio                                   |
| Data Fetching           | TanStack Query v5 (React Query)    | Cache, revalidação, invalidação seletiva             |
| Forms                   | Zod                                | Validação client-side                                |
| Markdown (Leitura)      | react-markdown + rehype-sanitize   | Renderização segura sem dangerouslySetInnerHTML       |
| Markdown (Editor)       | @uiw/react-md-editor              | Editor WYSIWYG para CMS                             |
| Ícones                  | Lucide Icons                       | Alinhado ao estilo Linear                            |
| Tipografia              | Inter (sans-serif)                 | Consistente com referência Linear                    |
| Tema                    | Light mode fixo                    | Dark mode fora de escopo v1                          |
| Deploy                  | Docker (standalone com SSR)        | Container separado; output: standalone               |

---

## 2. Arquitetura do Frontend

### 2.1 Diagrama de Componentes

```
┌────────────────────────────────────────────────────────────┐
│                    Next.js Application                     │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    App Router                        │  │
│  │                                                      │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │          RootLayout (layout.tsx)                 │ │  │
│  │  │  ┌────────────┐  ┌──────────────────────────┐   │ │  │
│  │  │  │  Sidebar    │  │    Content Area           │   │ │  │
│  │  │  │  (menu     │  │                            │   │ │  │
│  │  │  │   lateral)  │  │  ┌──── Pages ──────────┐  │   │ │  │
│  │  │  │            │  │  │ /         → Home     │  │   │ │  │
│  │  │  │ SearchBar  │  │  │ /sections → Section  │  │   │ │  │
│  │  │  │            │  │  │ /search   → Results  │  │   │ │  │
│  │  │  │ NavLinks   │  │  │ /cms      → CMS      │  │   │ │  │
│  │  │  │            │  │  └──────────────────────┘  │   │ │  │
│  │  │  └────────────┘  └──────────────────────────────┘   │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   State Layer                        │  │
│  │  ┌───────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │  Zustand   │  │ TanStack     │  │   Zod        │  │  │
│  │  │  Stores    │  │ Query Cache  │  │   Schemas    │  │  │
│  │  └───────────┘  └──────────────┘  └──────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                           │                                │
│                      fetch / REST                          │
│                           │                                │
└───────────────────────────┼────────────────────────────────┘
                            ▼
                   ┌─────────────────┐
                   │  NestJS Backend  │
                   │  (API REST)      │
                   └─────────────────┘
```

### 2.2 Estrutura de Diretórios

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
│   │       ├── page.tsx           ← Página interna de seção
│   │       ├── loading.tsx        ← Loading da seção
│   │       └── error.tsx          ← Error boundary da seção
│   ├── search/
│   │   └── page.tsx               ← Página de resultados de busca
│   └── cms/
│       ├── layout.tsx             ← CMS layout (sem sidebar do hub)
│       ├── page.tsx               ← Painel principal do CMS
│       ├── sections/
│       │   ├── new/
│       │   │   └── page.tsx       ← Formulário de criação de seção
│       │   └── [id]/
│       │       └── page.tsx       ← Edição de seção + gerenciamento de sub-itens
│       └── sub-items/
│           ├── new/
│           │   └── page.tsx       ← Formulário de criação de sub-item
│           └── [id]/
│               └── page.tsx       ← Edição de sub-item
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx            ← Menu lateral fixo
│   │   ├── SearchBar.tsx          ← Barra de busca global
│   │   └── NavLink.tsx            ← Item do menu com highlight ativo
│   ├── hub/
│   │   ├── SectionCard.tsx        ← Card de seção na página inicial
│   │   ├── SectionGrid.tsx        ← Grid de cards
│   │   └── SectionCardSkeleton.tsx ← Skeleton de loading
│   ├── sections/
│   │   ├── SubItemList.tsx        ← Lista de sub-itens
│   │   ├── SubItemDocument.tsx    ← Renderização de conteúdo Markdown
│   │   ├── SubItemLink.tsx        ← Item de link externo
│   │   └── SubItemSkeleton.tsx    ← Skeleton de loading
│   ├── search/
│   │   ├── SearchResults.tsx      ← Lista de resultados
│   │   ├── SearchResultItem.tsx   ← Item individual do resultado
│   │   └── SearchEmpty.tsx        ← Empty state da busca
│   ├── cms/
│   │   ├── SectionForm.tsx        ← Form de criação/edição de seção
│   │   ├── SectionList.tsx        ← Lista de seções no CMS
│   │   ├── SectionListItem.tsx    ← Item de seção com ações
│   │   ├── SubItemForm.tsx        ← Form de criação/edição de sub-item
│   │   ├── SubItemListCms.tsx     ← Lista de sub-itens no CMS (com ações)
│   │   ├── SubItemListItemCms.tsx ← Item de sub-item com ações
│   │   ├── ReorderControls.tsx    ← Botões ↑/↓ para reordenação
│   │   ├── ColorPicker.tsx        ← Seletor de cor para seções
│   │   ├── MarkdownEditor.tsx     ← Wrapper do @uiw/react-md-editor
│   │   ├── ConfirmDialog.tsx      ← Dialog de confirmação (Radix UI)
│   │   └── StatusBadge.tsx        ← Badge ativo/inativo
│   └── ui/
│       ├── Button.tsx             ← Botão base (variantes: primary, secondary, danger)
│       ├── Input.tsx              ← Input de texto com label e erro
│       ├── Textarea.tsx           ← Textarea com label e erro
│       ├── Toast.tsx              ← Notificações via Radix Toast
│       ├── Dialog.tsx             ← Dialog/Modal via Radix Dialog
│       ├── Dropdown.tsx           ← Menu dropdown via Radix DropdownMenu
│       ├── Skeleton.tsx           ← Componente skeleton genérico
│       └── EmptyState.tsx         ← Componente de empty state genérico
├── lib/
│   ├── api.ts                     ← Cliente HTTP (fetch wrapper com base URL)
│   ├── queries/
│   │   ├── sections.ts            ← React Query hooks para seções
│   │   ├── sub-items.ts           ← React Query hooks para sub-itens
│   │   └── search.ts              ← React Query hooks para busca
│   └── utils/
│       ├── cn.ts                  ← Utility para classNames (clsx + twMerge)
│       └── sanitize.ts            ← Config do rehype-sanitize
├── stores/
│   ├── sidebar.ts                 ← Zustand: estado do sidebar
│   └── search.ts                  ← Zustand: estado da busca
├── schemas/
│   ├── section.schema.ts          ← Zod: validação de formulário de seção
│   └── sub-item.schema.ts         ← Zod: validação de formulário de sub-item
└── types/
    ├── section.ts                 ← TypeScript interfaces para Section
    ├── sub-item.ts                ← TypeScript interfaces para SubItem
    └── search.ts                  ← TypeScript interfaces para Search Results
```

### 2.3 Princípios de Renderização

| Tipo de Página | Estratégia de Renderização | Justificativa |
| -------------- | -------------------------- | ------------- |
| Página inicial (`/`) | Server Component + client fetch (TanStack Query) | Skeleton imediato via RSC, dados via client para revalidação automática |
| Página de seção (`/sections/[slug]`) | Server Component + client fetch | URL compartilhável precisa de SSR para SEO interno; dados via client |
| Página de busca (`/search`) | Client Component | Interatividade total: input + resultados dinâmicos |
| CMS (`/cms/*`) | Client Component | Formulários interativos, mutations, estados locais |

---

## 3. Rotas e Páginas

### 3.1 Mapa de Rotas

| Rota | Tipo | Autenticação | Descrição |
| ---- | ---- | ------------ | --------- |
| `/` | Pública | Nenhuma | Página inicial com grid de cards de seções |
| `/sections/[slug]` | Pública | Nenhuma | Página interna de seção com sub-itens |
| `/search` | Pública | Nenhuma | Resultados da busca global |
| `/cms` | Pública | Nenhuma (MVP) | Painel principal do CMS |
| `/cms/sections/new` | Pública | Nenhuma | Formulário de criação de seção |
| `/cms/sections/[id]` | Pública | Nenhuma | Edição de seção + gerenciamento de sub-itens |
| `/cms/sub-items/new?sectionId=xxx` | Pública | Nenhuma | Formulário de criação de sub-item |
| `/cms/sub-items/[id]` | Pública | Nenhuma | Edição de sub-item |

---

### 3.2 Página Inicial — `/`

```
/
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - RootLayout (layout.tsx)
    ├── Sidebar (menu lateral fixo)
    │   ├── Logo / Link "Início"
    │   ├── SearchBar (barra de busca global)
    │   ├── NavLink[] (links para cada seção ativa)
    │   └── NavLink "Gerenciar conteúdo" (link para /cms)
    └── Content Area
        └── SectionGrid
            └── SectionCard[] (card por seção ativa)

Data fetching:
  - GET /api/sections (status=active)
  - TanStack Query: useQuery({ queryKey: ['sections'], queryFn: fetchSections })
  - Revalidação: refetch on window focus + staleTime: 60s

Estados obrigatórios:
  Loading:  Grid de SectionCardSkeleton (mínimo 6 skeletons)
  Empty:    EmptyState com mensagem "Nenhuma seção cadastrada ainda. Acesse o CMS para começar."
  Error:    Banner "Não foi possível carregar o conteúdo. Tente novamente." + botão "Tentar novamente" (retry)
  Success:  Grid responsivo de SectionCards

Comportamento do SectionCard:
  - Exibe: nome da seção + cor identificadora (background ou borda colorida)
  - Card inteiro é clicável (RN-003) — <Link> ou <a> cobrindo toda a área
  - Hover: efeito visual sutil (elevação, escurecimento leve)
  - Clique: navega para /sections/[slug]
  - Título longo (>60 chars): truncar com reticências no card (CSS text-overflow)
  - Sem cor configurada: cor padrão neutra do tema
  - Navegação por teclado: Tab para focar, Enter para navegar (acessibilidade)
  - Múltiplos cliques rápidos: não deve disparar múltiplas navegações (debounce ou disabled durante transição)

Layout do grid:
  - Grid responsivo com colunas adaptativas
  - Desktop ≥ 1440px: 4 colunas
  - Desktop ≥ 1280px: 3 colunas
  - Desktop ≥ 1024px: 2 colunas (largura mínima suportada)
  - Espaçamento consistente entre cards (gap uniforme)
  - >20 seções: grid com scroll vertical (sem quebra de layout)
```

---

### 3.3 Página de Seção — `/sections/[slug]`

```
/sections/[slug]
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - RootLayout
    ├── Sidebar (NavLink da seção atual destacado como ativo)
    └── Content Area
        ├── SectionHeader (título + descrição da seção)
        └── SubItemList
            └── SubItemDocument[] / SubItemLink[]

Data fetching:
  - GET /api/sections/slug/:slug (retorna seção com sub-itens)
  - TanStack Query: useQuery({ queryKey: ['section', slug], queryFn: () => fetchSectionBySlug(slug) })
  - Revalidação: refetch on window focus

Estados obrigatórios:
  Loading:  SectionHeader skeleton + SubItemSkeleton[] (mínimo 3)
  Empty:    Título da seção exibido + EmptyState "Esta seção ainda não possui conteúdo. Acesse o CMS para adicionar sub-itens."
  Error:    Se 404 → redirecionar para página 404 customizada
            Se outro erro → Banner "Não foi possível carregar o conteúdo. Tente novamente." + botão retry
  Success:  Título, descrição, lista de sub-itens

Comportamento dos sub-itens:
  Tipo DOCUMENT:
    - Ao clicar: expande/mostra o conteúdo Markdown renderizado na mesma página
    - Conteúdo renderizado via react-markdown com rehype-sanitize
    - Conteúdo extenso: scroll na área de conteúdo sem afetar o menu lateral
    - Sub-item sem conteúdo (content=null): exibir "Conteúdo ainda não disponível."
    - Cada sub-item tem um id no DOM para anchor links (busca direciona para cá)

  Tipo EXTERNAL_LINK:
    - Ao clicar: abre URL em nova aba com target="_blank" rel="noopener noreferrer" (RN-009)
    - Indicação visual de que é link externo (ícone de link externo ao lado do título)
    - Hub permanece na aba original

  Título longo (>120 chars): truncar na listagem, exibir completo na visualização expandida

Comportamento da URL:
  - Seção inexistente: página 404 com link para voltar à página inicial
  - Seção inativa (API retorna 404): mesma página 404
  - Acesso direto por URL: sidebar destaca item correspondente automaticamente
```

---

### 3.4 Página de Busca — `/search`

```
/search?q=termo
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - RootLayout
    ├── Sidebar (SearchBar com termo pré-preenchido)
    └── Content Area
        └── SearchResults
            └── SearchResultItem[]

Data fetching:
  - GET /api/search?q=termo
  - TanStack Query: useQuery({
      queryKey: ['search', q],
      queryFn: () => search(q),
      enabled: q.length >= 2,
    })
  - Debounce de 300ms no input de busca antes de disparar

Fluxo de busca:
  1. Usuário digita na SearchBar (disponível em todas as páginas via sidebar)
  2. Com ≥ 2 caracteres: debounce 300ms → dispara busca
  3. Com < 2 caracteres: exibir dica "Digite ao menos 2 caracteres para buscar" (sem disparar)
  4. Durante busca: loading spinner inline na SearchBar
  5. Resultados: navega para /search?q=termo OU exibe em overlay/modal

Estados obrigatórios:
  Loading:  Skeleton de 5 itens de resultado
  Empty:    SearchEmpty com "Nenhum resultado encontrado para '[termo]'. Tente outros termos."
  Error:    "Não foi possível executar a busca. Tente novamente." + botão retry
  Success:  Lista de SearchResultItem[]

Comportamento do SearchResultItem:
  - Exibe: título, seção de origem (badge com nome da seção), snippet com termo destacado (bold)
  - Tipo sub_item (document): clique navega para /sections/[sectionSlug] e rola até o sub-item (anchor)
  - Tipo sub_item (external_link): clique abre URL em nova aba (RN-009)
  - Tipo section: clique navega para /sections/[sectionSlug]
  - Snippet: trecho de ~200 chars onde o termo aparece, com o termo em negrito
  - Item removido entre busca e clique: página 404 com link para nova busca

Comportamento da SearchBar:
  - Disponível em TODAS as páginas via sidebar
  - Navegar para resultado NÃO limpa o campo de busca (RN-015) — permite refinamento
  - Ao apagar o termo: limpar resultados e retornar ao estado neutro
  - Caracteres especiais (<, >, #, /, ?): tratados de forma segura (sanitizados no frontend antes de enviar)
```

---

### 3.5 CMS — Painel Principal — `/cms`

```
/cms
Auth:   Nenhuma (MVP — RN-GLOBAL-001)
Guard:  Nenhum

Componentes principais:
  - RootLayout (ou CMS-specific layout)
    └── Content Area
        ├── CMS Header ("Gerenciar Conteúdo" + botão "Nova Seção")
        └── SectionList
            └── SectionListItem[] (todas as seções — ativas e inativas)

Data fetching:
  - GET /api/sections?status=all
  - TanStack Query: useQuery({ queryKey: ['sections', 'all'], queryFn: () => fetchSections('all') })

Estados obrigatórios:
  Loading:  Lista de skeletons
  Empty:    "Nenhuma seção cadastrada. Clique em 'Nova Seção' para começar."
  Error:    Banner de erro com retry
  Success:  Lista de seções com ações

Comportamento do SectionListItem:
  - Exibe: nome, cor (swatch), status (badge: "Ativo" verde / "Inativo" cinza), contagem de sub-itens
  - Ações por seção:
    - "Editar" → navega para /cms/sections/[id]
    - "Inativar" / "Reativar" → PATCH /api/sections/:id/status → feedback via Toast
    - "Remover" → abre ConfirmDialog → DELETE /api/sections/:id → feedback via Toast
    - "↑ Mover para cima" / "↓ Mover para baixo" → PUT /api/sections/reorder

  - Seção com apenas 1 item: botões de reordenação desabilitados (ou ocultos)
  - Seção inativa: visual diferenciado (opacidade reduzida, badge "Inativo")
  - Após remoção: seção desaparece da lista; Toast "Seção removida com sucesso"
  - Após alteração de status: badge atualizado; Toast "Seção inativada/reativada com sucesso"

Ações de reordenação:
  - Controles "↑" e "↓" ao lado de cada seção (US-013a)
  - Ao clicar: reordena localmente no estado → chama PUT /api/sections/reorder
  - Falha na API: restaurar ordem anterior + Toast "Não foi possível salvar a nova ordem. Tente novamente."
  - Lista com 1 seção: controles desabilitados
```

---

### 3.6 CMS — Criar Seção — `/cms/sections/new`

```
/cms/sections/new
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - SectionForm (modo: criação)
    ├── Input "Nome da seção" (obrigatório)
    ├── ColorPicker "Cor identificadora" (obrigatório)
    ├── Textarea "Descrição" (opcional, máx. 255 chars)
    ├── Botão "Criar seção" (submit)
    └── Botão "Cancelar" (volta para /cms)

Validação client-side (Zod):
  name:        z.string().min(2).max(60).trim().refine(v => v.trim().length > 0)
  color:       z.string().regex(/^#[0-9A-Fa-f]{6}$/)
  description: z.string().max(255).optional()

Submit:
  - POST /api/sections com body: { name, color, description }
  - TanStack Mutation: useMutation + invalidateQueries(['sections'])

Estados obrigatórios:
  Idle:       Formulário vazio pronto para preenchimento
  Validating: Campos com erro destacados inline com mensagem
  Submitting: Botão "Criar seção" desabilitado + spinner
  Success:    Toast "Seção criada com sucesso!" → redirect para /cms
  Error 409:  Mensagem inline no campo nome: "Já existe uma seção com esse nome. Escolha um nome diferente."
  Error API:  Toast "Erro ao criar seção. Tente novamente." — formulário preservado

Comportamento de validação:
  - Nome vazio: "O nome da seção é obrigatório" (destaque no campo)
  - Nome < 2 chars: "Nome deve ter pelo menos 2 caracteres"
  - Nome com apenas espaços: tratar como vazio (RN-017)
  - Sanitização de caracteres especiais no nome: strip de tags HTML antes de enviar
```

---

### 3.7 CMS — Editar Seção — `/cms/sections/[id]`

```
/cms/sections/[id]
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - SectionForm (modo: edição, pré-preenchido)
    ├── Input "Nome" (pré-preenchido)
    ├── ColorPicker "Cor" (pré-preenchido)
    ├── Textarea "Descrição" (pré-preenchido)
    ├── Botão "Salvar alterações"
    └── Botão "Cancelar"
  - Divider
  - SubItemListCms (lista de sub-itens desta seção)
    ├── Botão "Adicionar sub-item" → /cms/sub-items/new?sectionId=[id]
    └── SubItemListItemCms[] (cada sub-item com ações)

Data fetching:
  - GET /api/sections/:id (seção com sub-itens)
  - TanStack Query: useQuery({ queryKey: ['section', id] })

Submit (edição da seção):
  - PATCH /api/sections/:id
  - Após sucesso: invalidateQueries(['sections']) + Toast "Seção atualizada!"

Sub-itens:
  - Lista de sub-itens com ações: editar, remover, reordenar
  - "Editar" → navega para /cms/sub-items/[subItemId]
  - "Remover" → ConfirmDialog → DELETE /api/sub-items/:id → Toast + lista atualizada
  - "↑/↓ Reordenar" → PUT /api/sub-items/reorder → feedback imediato
  - Tipo do sub-item indicado visualmente (ícone: 📄 documento | 🔗 link externo)

Diálogo de remoção de sub-item:
  - Texto: "Tem certeza que deseja remover o sub-item '[título]'? Esta ação é permanente."
  - Botões: "Cancelar" | "Remover" (destaque em vermelho)
  - Cancelar: fecha dialog, sem alteração
  - Falha API: Toast "Não foi possível remover o item. Tente novamente." — sub-item permanece

Validação: mesma da criação (RN-022)
```

---

### 3.8 CMS — Criar Sub-item — `/cms/sub-items/new?sectionId=xxx`

```
/cms/sub-items/new?sectionId=[sectionId]
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - SubItemForm (modo: criação)
    ├── Input "Título" (obrigatório)
    ├── Select "Tipo" (obrigatório: "Documento" | "Link externo")
    ├── Se tipo=document: MarkdownEditor (editor com toolbar e preview)
    ├── Se tipo=external_link: Input "URL" (obrigatório)
    ├── Botão "Criar sub-item"
    └── Botão "Cancelar" (volta para /cms/sections/[sectionId])

Validação client-side (Zod):
  title:   z.string().min(2).max(120).trim().refine(v => v.trim().length > 0)
  type:    z.enum(['document', 'external_link'])
  content: z.string().optional() (quando type=document)
  url:     z.string().regex(/^https?:\/\//).when(type === 'external_link', obrigatório)

Submit:
  - POST /api/sub-items com body: { sectionId, title, type, content?, url? }
  - Após sucesso: invalidateQueries(['section', sectionId]) + Toast + redirect para /cms/sections/[sectionId]

Estados:
  Tipo "Documento":
    - MarkdownEditor com toolbar (bold, italic, headers, links, code, listas)
    - Preview ao lado (modo split) ou abaixo
    - Content opcional na criação (RN-021)

  Tipo "Link externo":
    - Input de URL
    - URL sem protocolo → "Informe uma URL válida, incluindo http:// ou https://"
    - Validação em tempo real enquanto digita (após blur)

  Falha API: Toast "Erro ao salvar sub-item. O conteúdo não foi perdido — tente novamente." — formulário preservado
```

---

### 3.9 CMS — Editar Sub-item — `/cms/sub-items/[id]`

```
/cms/sub-items/[id]
Auth:   Nenhuma
Guard:  Nenhum

Componentes principais:
  - SubItemForm (modo: edição, pré-preenchido)
    ├── Input "Título" (pré-preenchido)
    ├── Campo "Tipo" (readonly — tipo é imutável após criação, RN-027)
    ├── Se tipo=document: MarkdownEditor (pré-preenchido com content)
    ├── Se tipo=external_link: Input "URL" (pré-preenchido)
    ├── Botão "Salvar alterações"
    └── Botão "Cancelar"

Data fetching:
  - GET /api/sub-items/:id
  - TanStack Query: useQuery({ queryKey: ['sub-item', id] })

Submit:
  - PATCH /api/sub-items/:id com body: { title?, content?, url? }
  - Tipo NÃO é enviado no body (imutável — RN-027)
  - Após sucesso: invalidateQueries(['section', sectionId]) + Toast + redirect

Estados:
  - Campo "Tipo" exibido como texto readonly (não editável), com indicação visual
  - Mesmas regras de validação da criação (RN-022)
  - A edição não altera displayOrder (RN-023)
  - Fechar aba sem salvar: conteúdo perdido sem aviso (sem autosave no MVP)
  - Dois editores simultâneos: último a salvar prevalece (sem controle de conflito no MVP)
  - Falha API: Toast de erro, alterações preservadas em tela
```

---

### 3.10 Página 404 — Not Found

```
/qualquer-rota-inexistente
Componentes:
  - Ilustração ou ícone 404
  - Título: "Página não encontrada"
  - Mensagem: "O conteúdo que você procura não existe ou foi removido."
  - Link: "Voltar à página inicial" → /
  - Link: "Fazer uma busca" → /search

Acessível quando:
  - Rota não existe
  - Seção inativa acessada por URL direta (RN-008)
  - Item removido entre busca e clique
```

---

## 4. Contrato de API (Consumo)

O frontend consome a API REST do backend NestJS. Todas as interfaces TypeScript devem refletir o contrato definido no `backend-spec.md`.

### 4.1 Interfaces TypeScript

```typescript
// src/types/section.ts
export interface Section {
  _id: string;
  name: string;
  slug: string;
  color: string;
  description: string | null;
  status: 'active' | 'inactive';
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
  type: 'document' | 'external_link';
  content: string | null;
  url: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

// src/types/search.ts
export interface SearchResult {
  _id: string;
  type: 'section' | 'sub_item';
  title: string;
  snippet: string | null;
  sectionId: string | null;
  sectionName: string;
  sectionSlug: string;
  subItemType: 'document' | 'external_link' | null;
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

### 4.2 Cliente HTTP

```typescript
// src/lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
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

### 4.3 Endpoints Consumidos

| Página / Componente | Método | Endpoint | Quando |
| ------------------- | ------ | -------- | ------ |
| Sidebar (NavLinks) | GET | /api/sections | Ao montar o layout (sections ativas) |
| Página Inicial | GET | /api/sections | Ao montar (sections ativas) |
| Página de Seção | GET | /api/sections/slug/:slug | Ao montar com [slug] |
| Busca | GET | /api/search?q=termo | Ao digitar (debounce 300ms, ≥2 chars) |
| CMS — Painel | GET | /api/sections?status=all | Ao montar (todas as seções) |
| CMS — Editar Seção | GET | /api/sections/:id | Ao montar com [id] |
| CMS — Criar Seção | POST | /api/sections | Ao submeter formulário |
| CMS — Editar Seção | PATCH | /api/sections/:id | Ao submeter formulário |
| CMS — Status | PATCH | /api/sections/:id/status | Ao clicar "Inativar/Reativar" |
| CMS — Reordenar Seções | PUT | /api/sections/reorder | Ao clicar ↑/↓ |
| CMS — Remover Seção | DELETE | /api/sections/:id | Ao confirmar remoção |
| CMS — Criar Sub-item | POST | /api/sub-items | Ao submeter formulário |
| CMS — Editar Sub-item | PATCH | /api/sub-items/:id | Ao submeter formulário |
| CMS — Reordenar Sub-itens | PUT | /api/sub-items/reorder | Ao clicar ↑/↓ |
| CMS — Remover Sub-item | DELETE | /api/sub-items/:id | Ao confirmar remoção |

---

## 5. Gerenciamento de Estado

### 5.1 TanStack Query (Server State)

Todos os dados do servidor são gerenciados via TanStack Query. Configuração global:

```typescript
// src/lib/queries/config.ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,        // 1 minuto antes de considerar stale
      refetchOnWindowFocus: true,   // refetch ao focar a aba
      retry: 2,                     // 2 retries em caso de falha
      refetchOnReconnect: true,     // refetch ao reconectar
    },
  },
});
```

**Query Keys:**

| Key | Endpoint | Usado por |
| --- | -------- | --------- |
| `['sections']` | GET /api/sections (active) | Sidebar, Página Inicial |
| `['sections', 'all']` | GET /api/sections?status=all | CMS Painel |
| `['section', slug]` | GET /api/sections/slug/:slug | Página de Seção |
| `['section', id]` | GET /api/sections/:id | CMS Editar Seção |
| `['sub-item', id]` | GET /api/sub-items/:id | CMS Editar Sub-item |
| `['search', q]` | GET /api/search?q=... | Busca |

**Invalidação de cache (após mutations):**

| Mutation | Invalidar |
| -------- | --------- |
| Criar seção | `['sections']`, `['sections', 'all']` |
| Editar seção | `['sections']`, `['sections', 'all']`, `['section', slug]`, `['section', id]` |
| Alterar status | `['sections']`, `['sections', 'all']` |
| Remover seção | `['sections']`, `['sections', 'all']` |
| Reordenar seções | `['sections']`, `['sections', 'all']` |
| Criar sub-item | `['section', sectionId]`, `['sections', 'all']` |
| Editar sub-item | `['section', sectionId]`, `['sub-item', id]` |
| Remover sub-item | `['section', sectionId]` |
| Reordenar sub-itens | `['section', sectionId]` |

### 5.2 Zustand (Client State)

```typescript
// src/stores/search.ts
interface SearchStore {
  query: string;              // termo atual da busca
  setQuery: (q: string) => void;
  clearQuery: () => void;
}

// src/stores/sidebar.ts
interface SidebarStore {
  isCollapsed: boolean;       // reservado para futuro (sidebar collapsible)
  activeSlug: string | null;  // slug da seção ativa (derivado da rota)
  setActiveSlug: (slug: string | null) => void;
}
```

**Regra:** Dados do servidor NUNCA são armazenados no Zustand — apenas no TanStack Query cache. Zustand é exclusivo para estado de UI local.

---

## 6. Componentes e Design System

### 6.1 Design Tokens (Linear Reference)

```css
/* Baseado no Linear Design System — light mode */
:root {
  /* Cores base */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F9FAFB;
  --color-bg-tertiary: #F3F4F6;
  --color-bg-sidebar: #FAFBFC;

  /* Texto */
  --color-text-primary: #111827;
  --color-text-secondary: #6B7280;
  --color-text-tertiary: #9CA3AF;

  /* Bordas */
  --color-border-primary: #E5E7EB;
  --color-border-secondary: #F3F4F6;

  /* Ações */
  --color-accent: #5E6AD2;          /* Linear purple */
  --color-accent-hover: #4F5ABF;
  --color-danger: #EF4444;
  --color-danger-hover: #DC2626;
  --color-success: #10B981;

  /* Tipografia */
  --font-family: 'Inter', -apple-system, sans-serif;
  --font-size-xs: 0.75rem;          /* 12px */
  --font-size-sm: 0.8125rem;        /* 13px */
  --font-size-base: 0.875rem;       /* 14px — Linear usa 14px como base */
  --font-size-lg: 1rem;             /* 16px */
  --font-size-xl: 1.25rem;          /* 20px */
  --font-size-2xl: 1.5rem;          /* 24px */

  /* Espaçamento */
  --spacing-xs: 0.25rem;            /* 4px */
  --spacing-sm: 0.5rem;             /* 8px */
  --spacing-md: 0.75rem;            /* 12px */
  --spacing-lg: 1rem;               /* 16px */
  --spacing-xl: 1.5rem;             /* 24px */
  --spacing-2xl: 2rem;              /* 32px */

  /* Sidebar */
  --sidebar-width: 240px;

  /* Bordas */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;

  /* Sombras */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
}
```

### 6.2 Radix UI Primitives Utilizados

| Primitive | Componente | Uso |
| --------- | ---------- | --- |
| `@radix-ui/react-dialog` | ConfirmDialog, Modals | Confirmação de remoção (RN-025) |
| `@radix-ui/react-dropdown-menu` | Dropdown | Menu de ações por seção/sub-item no CMS |
| `@radix-ui/react-toast` | Toast | Feedback de ações (sucesso, erro) |
| `@radix-ui/react-tooltip` | Tooltip | Dicas em botões/ícones |
| `@radix-ui/react-select` | Select | Seletor de tipo de sub-item |

**Justificativa:** Radix primitives fornecem acessibilidade built-in (focus trap, keyboard navigation, ARIA attributes) — contribuindo para score Lighthouse Accessibility ≥ 80 (RNF-USO-002).

### 6.3 Renderização de Markdown

```typescript
// src/components/sections/SubItemDocument.tsx
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

<ReactMarkdown
  rehypePlugins={[rehypeSanitize]}
  components={{
    a: ({ href, children }) => (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  }}
>
  {content}
</ReactMarkdown>
```

**Segurança (RNF-SEG-002):**
- `rehype-sanitize` remove `<script>`, event handlers (`onclick`, `onerror`), e tags HTML perigosas
- Nenhuma tag perigosa pode ser renderizada a partir de conteúdo inserido pelo CMS
- Links dentro do Markdown: `target="_blank" rel="noopener noreferrer"` (RNF-SEG-003)

### 6.4 Editor Markdown (CMS)

```typescript
// src/components/cms/MarkdownEditor.tsx
import MDEditor from '@uiw/react-md-editor';

<MDEditor
  value={content}
  onChange={setContent}
  preview="live"           // split view: edição + preview
  height={400}
  textareaProps={{
    placeholder: 'Escreva o conteúdo em Markdown...',
  }}
/>
```

**Features do editor:**
- Toolbar: bold, italic, headers (H1–H6), links, código inline, code blocks, listas (ordenadas e não-ordenadas)
- Modo split: edição à esquerda, preview à direita
- Acessível para editores não-técnicos (Marina, Roberto)

---

## 7. Autenticação e Autorização (Frontend)

**Não se aplica no MVP.**

Todas as rotas são públicas. Não há guards de rota, redirecionamento para login, tokens, ou cookies de sessão (RN-GLOBAL-001).

O link "Gerenciar conteúdo" no menu lateral é visível para todos os usuários.

---

## 8. Requisitos Não-Funcionais (Implementação Frontend)

| RNF do PRD | Implementação |
| ---------- | ------------- |
| **RNF-PERF-001** — FCP < 1.5s, TTI < 3s | SSR via Server Components para shell inicial; lazy loading de rotas pesadas (CMS, editor Markdown); skeleton loading enquanto dados carregam |
| **RNF-USO-001** — Desktop ≥ 1024px | Layout fixo com sidebar 240px + área de conteúdo flexível; mín. 1024px de largura; sem responsividade mobile no MVP |
| **RNF-USO-002** — Acessibilidade ≥ 80 Lighthouse | Radix UI primitives (focus trap, keyboard nav, ARIA); contraste mínimo WCAG AA; Tab navigation nos cards e menu; Enter para ativar links; skip-to-content link |
| **RNF-SEG-002** — Prevenção de XSS | `rehype-sanitize` no react-markdown; nenhum `dangerouslySetInnerHTML`; sanitização de inputs nos formulários do CMS antes de enviar |
| **RNF-SEG-003** — Links externos seguros | Todos os `<a>` para URLs externas com `target="_blank" rel="noopener noreferrer"` — aplicado no react-markdown e nos SubItemLink |
| **RNF-DISP-002** — Erros graciosos | Error boundaries por rota (`error.tsx`); mensagens de erro em pt-BR; nenhuma tela em branco; nenhum stack trace exposto; botão de retry em todos os estados de erro |
| **RNF-MAN-001** — CMS operável por não-técnicos | Editor Markdown com toolbar visual (@uiw/react-md-editor); seletor de cor visual (ColorPicker); labels e mensagens em pt-BR; formulários com validação inline clara |

### 8.1 Resoluções Suportadas

| Resolução | Suporte | Notas |
| --------- | ------- | ----- |
| 1024px | ✅ Mínimo suportado | Menu não colapsa; conteúdo não é sobreposto |
| 1280px | ✅ Suportado | Layout padrão |
| 1440px | ✅ Suportado | Layout expandido |
| < 1024px (mobile/tablet) | ❌ Fora de escopo | Sem responsividade mobile no MVP |

### 8.2 Navegadores Suportados

- Chrome (última versão estável)
- Safari (última versão estável)
- Firefox (última versão estável — não prioritário, mas sem quebras)

### 8.3 Acessibilidade Checklist

- [ ] Todos os cards de seção navegáveis via Tab + Enter
- [ ] Menu lateral com role="navigation" e aria-label
- [ ] Item ativo do menu com aria-current="page"
- [ ] SearchBar com label acessível (aria-label ou `<label>`)
- [ ] Resultados de busca anunciados via aria-live
- [ ] ConfirmDialog com focus trap (Radix Dialog faz isso nativamente)
- [ ] Contraste mínimo WCAG AA em todos os textos
- [ ] Skip-to-content link como primeiro elemento focável
- [ ] Formulários do CMS com labels associados a cada campo
- [ ] Mensagens de erro de validação associadas ao campo via aria-describedby

---

## 9. Estratégia de Testes (Frontend)

### 9.1 Testes Unitários

**O que testar:**
- Componentes de UI isolados (SectionCard, SearchResultItem, StatusBadge, EmptyState)
- Schemas Zod (validação de formulários — cenários válidos e inválidos)
- Utility functions (cn, generateSlug, sanitize)
- Zustand stores (estado + ações)

**Exemplos de cenários:**
- SectionCard renderiza nome e cor corretamente
- SectionCard com título longo trunca com reticências
- SectionCard sem cor usa cor padrão
- Schema de seção rejeita nome vazio
- Schema de seção rejeita nome com apenas espaços
- Schema de sub-item rejeita URL sem protocolo quando tipo=external_link
- Schema de sub-item aceita content vazio quando tipo=document

### 9.2 Testes de Integração

**O que testar (com mock de API):**

**Hub público:**
- Página inicial renderiza grid de cards quando API retorna seções
- Página inicial mostra empty state quando API retorna array vazio
- Página inicial mostra erro quando API falha
- Clicar em card navega para /sections/[slug]
- Menu lateral mostra seções ativas e destaca a ativa
- Busca com ≥2 chars dispara request após debounce
- Busca com <2 chars não dispara request
- Resultados de busca navegam para seção/sub-item correto
- Página de seção mostra sub-itens ordenados
- Página de seção com slug inexistente mostra 404

**CMS:**
- Formulário de criação de seção: submete com dados válidos → sucesso
- Formulário de criação de seção: nome duplicado → mensagem de erro inline
- Formulário de edição: campos pré-preenchidos com dados atuais
- Remoção de seção: ConfirmDialog aparece → confirmar → seção removida
- Remoção de seção: ConfirmDialog → cancelar → seção mantida
- Reordenação: botões ↑/↓ atualizam ordem visual e chamam API
- Criar sub-item tipo document: editor Markdown visível
- Criar sub-item tipo external_link: campo URL visível, validação de protocolo

### 9.3 Testes E2E

**Fluxos completos (Cypress ou Playwright):**
- Acessar hub → ver cards → clicar em seção → ver sub-itens → buscar termo → navegar para resultado
- Acessar CMS → criar seção → editar seção → adicionar sub-item → editar sub-item → remover sub-item → remover seção
- Buscar termo existente → resultado encontrado com snippet → clicar → navegar corretamente
- Buscar termo inexistente → empty state
- Inativar seção → verificar que não aparece na página inicial → reativar → verificar que reaparece
- Reordenar seções → verificar nova ordem na página inicial

### 9.4 Testes Visuais

- Verificar layout em 1024px, 1280px e 1440px (RNF-USO-001)
- Verificar que menu lateral não colapsa nem sobrepõe conteúdo em 1024px
- Verificar contraste de texto (Lighthouse Accessibility)

---

## 10. Critérios de Aceitação Técnica (Frontend)

### Módulo Hub

```
US-001 (Visualizar Página Inicial)
→ CAt-F01: Página inicial exibe grid de SectionCards — 1 card por seção ativa
→ CAt-F02: Cada card mostra nome + cor da seção
→ CAt-F03: Cards ordenados conforme displayOrder do backend
→ CAt-F04: Sem seções → empty state "Nenhuma seção cadastrada ainda. Acesse o CMS para começar."
→ CAt-F05: API indisponível → mensagem de erro + botão retry
→ CAt-F06: Durante carregamento → skeleton loading (mínimo 6 placeholders)
→ CAt-F07: Grid não quebra com >20 seções — scroll vertical habilitado
→ CAt-F08: Seção sem cor → cor padrão neutra aplicada

US-002 (Acessar Seção via Card)
→ CAt-F09: Clicar em qualquer parte do card navega para /sections/[slug]
→ CAt-F10: Card inteiro é área clicável (RN-003)
→ CAt-F11: Navegação via teclado: Tab foca card, Enter navega (acessibilidade)
→ CAt-F12: Múltiplos cliques rápidos não disparam navegações múltiplas
```

### Módulo Navegação

```
US-003 (Menu Lateral Fixo)
→ CAt-F13: Menu lateral visível em TODAS as páginas (sticky, não rola com conteúdo — RN-004)
→ CAt-F14: Menu lista link "Início" + todas as seções ativas na ordem do CMS
→ CAt-F15: Navegação via menu não recarrega a página (SPA transition)
→ CAt-F16: >N seções que ultrapassam a altura → scroll interno independente do conteúdo
→ CAt-F17: Largura mínima 1024px → menu não colapsa nem sobrepõe conteúdo
→ CAt-F18: API falha → menu exibe última lista da sessionStorage; sem dados → indicação de indisponibilidade

US-004 (Destacar Seção Ativa)
→ CAt-F19: Item do menu correspondente à seção atual tem estilo ativo diferenciado
→ CAt-F20: Apenas 1 item ativo por vez (RN-006)
→ CAt-F21: Acesso por URL direta → item correto é destacado ao carregar
→ CAt-F22: Alternância entre seções → destaque atualizado em <100ms
→ CAt-F23: Página inicial → link "Início" ativo
```

### Módulo Seções

```
US-005 (Página Interna de Seção)
→ CAt-F24: Página exibe título, descrição (se houver), lista de sub-itens ordenados
→ CAt-F25: Seção sem sub-itens → "Esta seção ainda não possui conteúdo."
→ CAt-F26: URL de seção inexistente ou inativa → página 404
→ CAt-F27: Seção com muitos sub-itens (>50) → lista scrollável sem degradar performance

US-006 (Acessar Sub-item)
→ CAt-F28: Sub-item tipo document → conteúdo Markdown renderizado na mesma página (sanitizado)
→ CAt-F29: Sub-item tipo external_link → abre URL em nova aba com rel="noopener noreferrer"
→ CAt-F30: Sub-item sem conteúdo → "Conteúdo ainda não disponível."
→ CAt-F31: Nenhuma tag <script> ou event handler renderizado (RNF-SEG-002)
→ CAt-F32: Conteúdo extenso → scroll na área de conteúdo sem afetar sidebar
```

### Módulo Busca

```
US-007 (Busca Global)
→ CAt-F33: Barra de busca disponível em todas as páginas (via sidebar)
→ CAt-F34: ≥ 2 chars → busca disparada após debounce 300ms
→ CAt-F35: < 2 chars → dica "Digite ao menos 2 caracteres para buscar"
→ CAt-F36: Resultados exibem: título, seção de origem, snippet com termo destacado
→ CAt-F37: Sem resultados → "Nenhum resultado encontrado para '[termo]'. Tente outros termos."
→ CAt-F38: API falha → "Não foi possível executar a busca. Tente novamente." sem travar interface
→ CAt-F39: Caracteres especiais na busca tratados sem erro

US-008 (Navegar para Resultado)
→ CAt-F40: Resultado sub-item → navega para /sections/[sectionSlug] + scroll até sub-item via anchor
→ CAt-F41: Resultado seção → navega para /sections/[sectionSlug]
→ CAt-F42: Resultado link externo → abre em nova aba
→ CAt-F43: Navegação não limpa campo de busca (RN-015)
→ CAt-F44: Item removido entre busca e clique → página 404
→ CAt-F45: Anchor inexistente no DOM → navega para topo da seção (sem erro visual)
```

### Módulo CMS

```
US-009 (Criar Seção)
→ CAt-F46: Formulário com campos: nome (obrigatório), cor (obrigatório), descrição (opcional)
→ CAt-F47: Nome vazio → "O nome da seção é obrigatório" (inline)
→ CAt-F48: Nome duplicado → "Já existe uma seção com esse nome." (inline)
→ CAt-F49: Sucesso → Toast + redirect para /cms + seção visível na lista
→ CAt-F50: Falha API → Toast de erro + formulário preservado
→ CAt-F51: Criação rápida de múltiplas seções → cada operação independente

US-010 (Adicionar Sub-item)
→ CAt-F52: Formulário com seletor de tipo (documento | link externo) + campos condicionais
→ CAt-F53: Tipo documento → editor Markdown visível com toolbar e preview
→ CAt-F54: Tipo link externo → campo URL; sem protocolo → mensagem de erro
→ CAt-F55: Content vazio para documento → permitido (RN-021)
→ CAt-F56: Falha API → Toast + formulário preservado

US-011 (Editar Sub-item)
→ CAt-F57: Formulário pré-preenchido com dados atuais
→ CAt-F58: Campo "Tipo" exibido como readonly (imutável — RN-027)
→ CAt-F59: Posição mantida após edição (RN-023)

US-012 (Remover Sub-item)
→ CAt-F60: ConfirmDialog "Tem certeza?" com opções Cancelar e Remover
→ CAt-F61: Cancelar → fecha dialog, sem remoção
→ CAt-F62: Confirmar → sub-item removido + Toast
→ CAt-F63: Falha API → Toast + sub-item permanece

US-013a (Reordenar Seções)
→ CAt-F64: Controles ↑/↓ ao lado de cada seção
→ CAt-F65: Lista com 1 seção → controles desabilitados
→ CAt-F66: Sucesso → nova ordem refletida na lista e no hub público
→ CAt-F67: Falha API → ordem anterior restaurada + Toast

US-013b (Reordenar Sub-itens)
→ CAt-F68: Controles ↑/↓ ao lado de cada sub-item
→ CAt-F69: Lista com 1 sub-item → controles desabilitados
→ CAt-F70: Mesmo comportamento de reordenação de seções

US-014 (Inativar/Reativar Seção)
→ CAt-F71: Botão "Inativar" → status muda para inactive → badge atualizado
→ CAt-F72: Botão "Reativar" → status muda para active → badge atualizado
→ CAt-F73: Seção inativa no CMS com visual diferenciado (opacidade reduzida)
→ CAt-F74: Falha API → status inalterado + Toast

US-015 (Editar Seção)
→ CAt-F75: Formulário pré-preenchido com dados atuais (nome, cor, descrição)
→ CAt-F76: Mesmas validações da criação (RN-022)
→ CAt-F77: Posição inalterada após edição

US-016 (Remover Seção)
→ CAt-F78: Seção sem sub-itens → ConfirmDialog simples
→ CAt-F79: Seção com sub-itens → ConfirmDialog "Esta seção possui [N] sub-itens que também serão removidos permanentemente."
→ CAt-F80: Cancelar → seção mantida
→ CAt-F81: Confirmar → seção e sub-itens removidos + Toast

US-017 (Acessar CMS)
→ CAt-F82: Link "Gerenciar conteúdo" no menu lateral navega para /cms
→ CAt-F83: Acesso direto via URL /cms funciona normalmente
→ CAt-F84: Link "Gerenciar conteúdo" NÃO é destacado como item de seção ativa (visual separado)
```

### Transversais

```
Interface e Idioma
→ CAt-F85: Toda a interface em pt-BR: labels, mensagens de erro, empty states, confirmações (RN-GLOBAL-002)
→ CAt-F86: Nenhuma mensagem em inglês visível ao usuário final

Performance
→ CAt-F87: First Contentful Paint < 1.5s (RNF-PERF-001)
→ CAt-F88: Time to Interactive < 3s (RNF-PERF-001)
→ CAt-F89: Lighthouse Performance ≥ 80

Acessibilidade
→ CAt-F90: Lighthouse Accessibility ≥ 80 (RNF-USO-002)
→ CAt-F91: Navegação completa via teclado nos fluxos de leitura
→ CAt-F92: Contraste mínimo WCAG AA em todos os textos

Segurança
→ CAt-F93: Nenhum <script> renderizado a partir de conteúdo do CMS (RNF-SEG-002)
→ CAt-F94: Todos os links externos com rel="noopener noreferrer" (RNF-SEG-003)
```

---

## 11. Glossário Técnico

| Termo | Definição |
| ----- | --------- |
| **Server Component (RSC)** | Componente React que renderiza no servidor sem JavaScript no client. Usado para shell inicial e dados estáticos. |
| **Client Component** | Componente React que renderiza no client com interatividade (useState, useEffect, event handlers). Marcado com `'use client'`. |
| **App Router** | Sistema de roteamento do Next.js baseado em diretórios com layouts aninhados, loading states e error boundaries por rota. |
| **TanStack Query** | Biblioteca de data fetching para React que gerencia cache, revalidação automática, retry e estados de loading/error. |
| **Zustand** | Biblioteca de gerenciamento de estado global minimalista para React. Stores independentes por domínio. |
| **Zod** | Biblioteca de validação de schemas TypeScript. Usada para validação client-side nos formulários do CMS. |
| **Radix UI** | Conjunto de primitives de UI acessíveis (Dialog, Toast, Select) com comportamento correto (focus trap, keyboard nav, ARIA). |
| **rehype-sanitize** | Plugin do react-markdown que sanitiza HTML gerado a partir de Markdown, removendo tags perigosas. |
| **Skeleton** | Componente de placeholder visual que imita a forma do conteúdo enquanto os dados estão carregando. |
| **Stale Time** | Tempo configurado no TanStack Query após o qual os dados em cache são considerados "stale" e elegíveis para refetch. |
| **Query Key** | Identificador único de uma query no TanStack Query. Usado para cache, invalidação e refetch. |
| **Invalidation** | Processo de marcar queries como stale no TanStack Query, forçando refetch na próxima renderização. |
| **Debounce** | Técnica que atrasa a execução de uma função até que um período de inatividade passe. Usado na busca (300ms). |
| **Anchor Link** | Link que rola a página até um elemento específico identificado por `id`. Usado nos resultados de busca. |
| **Empty State** | Estado visual exibido quando uma lista ou seção não tem conteúdo. Sempre inclui próximo passo para o usuário. |
| **Error Boundary** | Componente React que captura erros de renderização em seus filhos e exibe fallback UI em vez de crash. |
| **Toast** | Notificação temporária não-intrusiva exibida após ações (sucesso, erro). Desaparece após alguns segundos. |

---

## 12. Rastreabilidade US → Frontend Spec

| User Story | Rota(s) | Componente(s) Principal(is) | Seção da Spec |
| ---------- | ------- | ---------------------------- | ------------- |
| US-001 — Visualizar Página Inicial | `/` | SectionGrid, SectionCard | 3.2 |
| US-002 — Acessar Seção via Card | `/` → `/sections/[slug]` | SectionCard (navegação) | 3.2 |
| US-003 — Menu Lateral Fixo | Todas | Sidebar, NavLink | 3.2 (layout) |
| US-004 — Destacar Seção Ativa | Todas | NavLink (estado ativo) | 3.2 (layout) |
| US-005 — Página Interna de Seção | `/sections/[slug]` | SubItemList | 3.3 |
| US-006 — Acessar Sub-item | `/sections/[slug]` | SubItemDocument, SubItemLink | 3.3 |
| US-007 — Busca Global | `/search` + Sidebar | SearchBar, SearchResults | 3.4 |
| US-008 — Navegar para Resultado | `/search` → destino | SearchResultItem | 3.4 |
| US-009 — Criar Seção | `/cms/sections/new` | SectionForm | 3.6 |
| US-010 — Adicionar Sub-item | `/cms/sub-items/new` | SubItemForm, MarkdownEditor | 3.8 |
| US-011 — Editar Sub-item | `/cms/sub-items/[id]` | SubItemForm | 3.9 |
| US-012 — Remover Sub-item | `/cms/sections/[id]` | ConfirmDialog | 3.7 |
| US-013a — Reordenar Seções | `/cms` | ReorderControls | 3.5 |
| US-013b — Reordenar Sub-itens | `/cms/sections/[id]` | ReorderControls | 3.7 |
| US-014 — Inativar/Reativar Seção | `/cms` | SectionListItem | 3.5 |
| US-015 — Editar Seção | `/cms/sections/[id]` | SectionForm | 3.7 |
| US-016 — Remover Seção | `/cms` | ConfirmDialog | 3.5 |
| US-017 — Acessar CMS | `/cms` | Sidebar (link "Gerenciar conteúdo") | 3.5 |

**Check de integridade:**
- ✅ Toda US tem pelo menos uma rota e um componente mapeado
- ✅ 8 rotas cobrindo 17 user stories
- ✅ Sidebar e SearchBar presentes em todas as páginas (layout compartilhado)
- ✅ Todos os empty states, loading states e error states documentados
- ✅ 94 critérios de aceitação técnica frontend definidos

---

## 13. Configuração e Deploy

### 13.1 Variáveis de Ambiente

| Variável | Obrigatória | Default | Descrição |
| -------- | ----------- | ------- | --------- |
| `NEXT_PUBLIC_API_URL` | Sim | `http://localhost:3001/api` | URL base da API NestJS |
| `PORT` | Não | `3000` | Porta do servidor Next.js |
| `NODE_ENV` | Não | `development` | Ambiente |

### 13.2 Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
```

**Nota:** Next.js com `output: 'standalone'` no `next.config.js` gera um servidor Node.js independente sem necessidade do `node_modules` completo.

### 13.3 Docker Compose (parcial — container frontend)

```yaml
frontend:
  build:
    context: ./frontend
    dockerfile: Dockerfile
  ports:
    - "${FRONTEND_PORT:-3000}:3000"
  environment:
    - NEXT_PUBLIC_API_URL=http://backend:3001/api
    - NODE_ENV=production
  depends_on:
    - backend
```

### 13.4 next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',    // build standalone para Docker
  reactStrictMode: true,
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
};

module.exports = nextConfig;
```
