# Research: Documentation Editor — Refactor para Notion-like Inline Editing

**Date**: 2026-05-02 11:18  
**Researched by**: Claude (rpi-research)  
**Status**: Complete  
**Informs**: Refatoração do componente de documentação dos projetos para suportar edição inline no estilo Notion — texto profissional, editável diretamente, com sidebar de table-of-contents.

---

## Summary

> O componente de documentação atual (`app/[locale]/projects/[slug]/documentation/page.tsx`) é **somente leitura** — exibe apenas uma lista de links externos para Google Drive, GitHub, Kanbanize e arquivos locais. Não existe nenhum editor de texto rico, nenhuma renderização de conteúdo e nenhuma biblioteca de editor instalada no projeto. A base de dados atual é 100% mock em memória (`lib/data.ts`). O projeto tem uma boa fundação técnica (Next.js 16, React 19, Tailwind v4, Radix UI, react-hook-form), mas para o refactor Notion-like será necessário adicionar uma biblioteca de rich-text (Tiptap é a mais compatível com o stack), criar um novo componente editor, uma sidebar TOC, e uma rota de documento individual. O ponto mais crítico: `DocumentRef` não possui campo de conteúdo — a interface precisa ser estendida.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `app/[locale]/projects/[slug]/documentation/page.tsx` | Página de documentação do projeto — exibe lista de DocumentRef agrupados por fonte (Google Drive, GitHub, etc.) | `ProjectDocumentationPage` (Server Component async) |
| `lib/data.ts` | Tipos TypeScript + dados mock de todos os projetos e documentos | `DocumentRef`, `Project`, `Integration`, `getProjectBySlug()` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `app/[locale]/projects/[slug]/layout.tsx` | Layout wrapper com tabs de navegação do projeto | Todas as sub-páginas do projeto |
| `components/project-tabs.tsx` | Navegação por tabs (Overview, Activity, **Documentation**, Architecture, Repositories) | `ProjectLayout` |
| `components/page-header.tsx` | Header com breadcrumbs e botões de ação | `ProjectLayout` |
| `components/latest-update.tsx` | Exibição de conteúdo autoral com metadata (autor, timestamp, saúde, reações) | `ProjectOverviewPage` |
| `components/project-properties.tsx` | Chips de metadados do projeto (status, prioridade, lead, integrações) | `ProjectOverviewPage` |
| `components/status-icons.tsx` | Ícones e labels para IntegrationIcon, HealthIcon, PriorityIcon | Múltiplos componentes |
| `components/ui/form.tsx` | Integração react-hook-form + Radix UI (FormField, FormItem, FormControl) | Formulários em geral |
| `components/ui/field.tsx` | FieldSet/FieldGroup composable com variantes de orientação | Formulários |
| `components/ui/textarea.tsx` | Textarea simples — sem features de rich text | Nenhum componente atual |
| `components/ui/card.tsx` | Container de conteúdo com CardHeader, CardContent | Múltiplos componentes |
| `components/ui/empty.tsx` | Estado vazio (Empty, EmptyHeader, EmptyTitle, EmptyDescription) | Páginas sem dados |
| `lib/utils.ts` | Utilitário `cn()` para merge de classes Tailwind | Todos os componentes |
| `messages/pt-BR.json` | Strings de i18n — inclui `projectDocumentation.*` | Página de documentação |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| *(Nenhum arquivo de teste encontrado no projeto)* | — | **100% sem cobertura** |

### Missing Files
> Arquivos que deveriam existir mas não existem.

- `components/documentation-editor.tsx` — **Missing**: Componente cliente de editor rich-text inline. Sem ele não é possível edição Notion-like.
- `components/documentation-toc.tsx` — **Missing**: Sidebar de table-of-contents com âncoras automáticas extraídas dos headings H1-H6.
- `components/documentation-toolbar.tsx` — **Missing**: Barra de formatação (bold, italic, heading, lists, code, etc.).
- `app/[locale]/projects/[slug]/documentation/[docId]/page.tsx` — **Missing**: Rota individual de documento para edição/visualização de um doc específico.
- `hooks/use-document-editor.ts` — **Missing**: Hook para gerenciar estado do editor (conteúdo, dirty state, save status).
- `types/document.ts` — **Missing**: Tipos estendidos para conteúdo rico (blocos, HTML/JSON/markdown).
- `app/api/documentation/[id]/route.ts` — **Missing**: API route para persistência. Atualmente não existe nenhuma rota `/api/*` no projeto.
- `tailwind.config.ts` — **Missing**: Plugin `@tailwindcss/typography` não instalado; necessário para estilização profissional de conteúdo gerado por editor.

---

## How It Works

> Evidência baseada em código. Sem opiniões.

### Entry Point & Data Flow

`app/[locale]/projects/[slug]/documentation/page.tsx:14` — Chama `getProjectBySlug(slug)` para recuperar o projeto  
→ `lib/data.ts:510` — `getProjectBySlug()` faz `projects.find(p => p.slug === slug)`  
→ `lib/data.ts:85-469` — `const projects: Project[]` — array hardcoded em memória  
→ `page.tsx:21-28` — Agrupa `project.documents` por `doc.source` (Integration type)  
→ `page.tsx:55-90` — Renderiza cada grupo como lista de `<a href={doc.url}>` — links externos  

**Não há renderização de conteúdo. Não há campo de conteúdo em `DocumentRef`. É apenas uma lista de links.**

### Key Components

**`ProjectDocumentationPage`** — `app/[locale]/projects/[slug]/documentation/page.tsx:9`  
- **Does**: Busca o projeto e renderiza lista de DocumentRef agrupados por integração  
- **Takes**: `{ params: { slug: string; locale: string } }` (Next.js dynamic route params)  
- **Returns**: JSX com botões de Search/Upload/AddLink + lista de links externos por grupo  
- **Assumes**: `getProjectBySlug()` retorna um projeto válido; chama `notFound()` se não encontrar  

**`getProjectBySlug`** — `lib/data.ts:510`  
- **Does**: Encontra um projeto pelo slug no array mock  
- **Takes**: `slug: string`  
- **Returns**: `Project | undefined`  
- **Assumes**: Dados mock globais como fonte de verdade  

**`DocumentRef` interface** — `lib/data.ts:1-10` (aproximado)  
```typescript
interface DocumentRef {
  id: string;
  title: string;
  source: Integration;    // "google-drive" | "github" | "kanbanize" | "local"
  url: string;            // Link externo — atualmente "#" nos mocks
  updatedAt: string;      // String legível ex: "2 days ago"
  author?: string;
}
```
**Não possui campo `content` ou `blocks` — crítico para inline editing.**

### Call Chain to Bedrock

```
[Browser] GET /pt-BR/projects/auth-service/documentation
  → app/[locale]/projects/[slug]/documentation/page.tsx (Server Component)
    → getProjectBySlug("auth-service") [lib/data.ts:510]
      → projects.find() [lib/data.ts:85-469]
        → [BEDROCK: const array em memória — sem DB, sem API, sem I/O]
  ← Retorna JSX com lista de <a href="#"> links
```

---

## Patterns & Conventions

### Conventions in Use
| Pattern | Example | Notes |
|---------|---------|-------|
| Nomenclatura de arquivos | `project-tabs.tsx`, `latest-update.tsx` | kebab-case consistente |
| Componentes UI primitivos | `ui/button.tsx`, `ui/card.tsx` | Radix UI wrapeado com `data-slot` |
| Exports nomeados | `export function ProjectDocumentationPage()` | Sem default exports |
| Alias de import | `@/components`, `@/lib`, `@/hooks` | Configurado em `tsconfig.json` |
| Utilitário de classes | `cn()` de `@/lib/utils` | Tailwind merge + clsx |
| Variantes CVA | `cva(base, { variants: {...} })` | Padrão em todos os UI components |
| `data-slot` attrs | `data-slot="card"`, `data-slot="button"` | Para composição e debugging |
| i18n | `useTranslations("namespace")` | next-intl; apenas pt-BR |
| Server Components | Async page functions, `await getTranslations()` | Padrão padrão do App Router |
| Client Components | `"use client"` explícito; mínimos e focados | `project-tabs.tsx`, `app-shell.tsx` |
| State management | `useState()` local apenas | Sem Zustand/Redux/Jotai |
| Formulários | `react-hook-form` + Radix primitives via `ui/form.tsx` | Usado em formulários complexos |

### Inconsistencies
- Lógica do componente de documentação está na página (`app/.../documentation/page.tsx`) em vez de em `/components/documentation-*.tsx` — diverge do padrão dos outros componentes de projeto.
- `latest-update.tsx` tem botão `<PencilLine>` "Update" sem `onClick` — placeholder visual sem funcionalidade.
- `activity/page.tsx` tem composer de comentário mockado (type="button" sem handlers).
- Buttons de Search/Upload/AddLink na página de documentation não têm handlers implementados.

---

## Constraints & Risks

- **Constraint: Sem rich-text library** — Nenhuma biblioteca de editor instalada. Precisará instalar e integrar (Tiptap recomendado pelo stack React 19 + Tailwind v4). Evidence: `package.json` — ausência total de tiptap, slate, prosemirror, lexical, quill.

- **Constraint: Sem campo de conteúdo em DocumentRef** — A interface não possui `content`, `body` ou `blocks`. Qualquer editor precisará de extensão do tipo. Evidence: `lib/data.ts` interface `DocumentRef`.

- **Constraint: Sem persistência** — Dados 100% em memória mock. Um editor salva para onde? Precisará de Server Action ou API route para persistência. Evidence: nenhum arquivo em `app/api/`, nenhuma chamada fetch em `lib/data.ts`.

- **Constraint: Tailwind Typography plugin ausente** — Para renderização profissional de conteúdo rich-text (prosa com espaçamento, headings, links, código), o plugin `@tailwindcss/typography` é necessário. Evidence: `package.json` sem `@tailwindcss/typography`.

- **Risk: Ruptura de dados mock** — Extender `DocumentRef` com campo `content` pode quebrar os dados mock existentes se não feito cuidadosamente. Evidence: `lib/data.ts:85-469` — todos os projetos com `documents: DocumentRef[]`.

- **Risk: App Router + Client Components para editor** — Um editor rich-text é inevitavelmente um Client Component. O atual `documentation/page.tsx` é Server Component. A divisão server/client precisa ser planejada para não regredir performance. Evidence: `page.tsx` sem `"use client"`.

- **Risk: Sem testes** — Zero cobertura. Um componente de editor complexo sem testes é frágil. Evidence: nenhum arquivo `.test.ts` ou `.spec.ts` no projeto.

- **Risk: i18n apenas pt-BR** — Novos strings do editor precisarão ser adicionados a `messages/pt-BR.json`. Evidence: `messages/pt-BR.json` sem strings de editor.

---

## Open Questions

| Question | Why it matters | How to answer it |
|----------|----------------|-----------------|
| O conteúdo do documento deve ser salvo em banco de dados ou continuar mock? | Determina se precisamos de API routes + DB ou apenas Server Actions com estado em memória | Definir com o time/produto antes do plano |
| A edição é por documento individual (rota `/documentation/[docId]`) ou inline na lista? | Afeta toda a arquitetura de roteamento e UX | Decidir UX com o produto — a imagem de referência sugere documento individual com sidebar TOC |
| Tiptap ou Slate/Lexical? | Tiptap tem melhor integração com Tailwind e é modular; Slate oferece mais controle mas mais boilerplate | Confirmar antes do plano — Tiptap recomendado |
| O `DocumentRef.source` (Google Drive, GitHub) deve coexistir com documentos locais editáveis? | Se sim, a lista de docs será híbrida (links externos + editáveis inline) | Definir escopo com produto |
| Há planos de colaboração em tempo real (múltiplos usuários editando)? | Muda radicalmente a escolha de library (y.js, CRDT) | Perguntar ao time |

---

---

## Respostas às Perguntas Abertas
| Question | Answer | Rationale |
|----------|--------|-----------|
| O conteúdo do documento deve ser salvo em banco de dados ou continuar mock? | Continuar mock em memória | O projeto atual é 100% mock, e o foco do refactor é a experiência de edição, não a persistência. Adicionar um DB e API routes seria escopo muito grande para esta fase. Podemos simular a persistência com estado em memória e Server Actions. |
| A edição é por documento individual (rota `/documentation/[docId]`) ou inline na lista? | Documento individual com rota `/documentation/[docId]` | A imagem de referência mostra uma interface Notion-like com sidebar de TOC, o que sugere uma experiência de documento completo. Editar inline na lista de links seria mais complexo e menos intuitivo para conteúdo rico. | 
| Tiptap ou Slate/Lexical? | Tiptap | Tiptap é mais leve, tem melhor integração com Tailwind e é mais fácil de configurar para casos de uso comuns. Slate e Lexical oferecem mais controle mas exigem muito mais boilerplate e customização. Para um MVP de editor Notion-like, Tiptap é a escolha mais pragmática. |
| O `DocumentRef.source` (Google Drive, GitHub) deve coexistir com documentos locais editáveis? | Sim, mas editáveis serão um novo tipo de source (ex: "local-editable") | Manter os links externos é importante para a funcionalidade atual. Podemos introduzir um novo tipo de documento editável sem quebrar os mocks existentes. A UI pode diferenciar-los visualmente (ícone diferente, seção separada). |
| Há planos de colaboração em tempo real (múltiplos usuários editando)? | Não no curto prazo | Colaboração em tempo real é um recurso complexo que requer infraestrutura adicional (WebSockets, CRDTs). Para esta fase, o foco é na edição individual. Podemos planejar colaboração para uma fase futura, mas não é necessário para o MVP. | 

---

## Chain of Evidence

```
[User: navega para /pt-BR/projects/auth-service/documentation]
  → Next.js App Router: app/[locale]/projects/[slug]/documentation/page.tsx
    → getProjectBySlug("auth-service")  [lib/data.ts:510]
      → Array.find() sobre projects[]  [lib/data.ts:85-469]
        → [BEDROCK: const projects: Project[] — memória, sem I/O]
    ← project.documents: DocumentRef[]
  → Agrupa por source (google-drive, github, kanbanize, local)
  → Renderiza <ul> de <a href={doc.url}> com IntegrationIcon + título + autor + data
    → IntegrationIcon  [components/status-icons.tsx]
    → integrationLabel [components/status-icons.tsx]
[User vê: lista de links externos agrupados por integração — sem editor, sem conteúdo]
```
