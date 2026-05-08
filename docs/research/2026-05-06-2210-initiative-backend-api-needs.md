# Research: Initiative screens and backend API needs

**Date**: 2026-05-06 22:10  
**Researched by**: Claude (rpi-research)  
**Status**: Complete  
**Informs**: Plan for replacing the initiative mock-data layer with NestJS APIs that feed the existing initiative screens and enforce the initiative-to-project relationship.

---

## Summary

> This investigation covered the full initiative route tree in `next-project/`, the mock contract in `next-project/lib/data.ts`, and the existing backend precedent in `nest-project/src/projects/`. The frontend initiative experience is already structurally present as list, overview, work, and documentation screens, but every read path still terminates in the in-memory `initiatives` array instead of HTTP or database access. The most important finding is that the current data contradicts the desired invariant: `developer-experience` is modeled with `projectsCount: 0` and `relatedProject: null` in `next-project/lib/data.ts:807-880`, while `nest-project` has no initiatives module to enforce that every initiative must belong to a project.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `next-project/app/[locale]/initiatives/page.tsx` | Initiative list screen that loads summary data and keeps create/filter/group controls disabled | `InitiativesPage` |
| `next-project/app/[locale]/initiatives/[slug]/layout.tsx` | Shared initiative detail shell with breadcrumbs and overview/work/documentation tabs | `InitiativeLayout` |
| `next-project/app/[locale]/initiatives/[slug]/page.tsx` | Initiative overview route | `InitiativeOverviewPage` |
| `next-project/app/[locale]/initiatives/[slug]/work/page.tsx` | Initiative work route | `InitiativeWorkPage` |
| `next-project/app/[locale]/initiatives/[slug]/documentation/page.tsx` | Initiative documentation route | `InitiativeDocumentationPage` |
| `next-project/lib/data.ts` | Frontend-only initiative and project domain types plus the in-memory `initiatives` array | `Initiative`, `initiatives`, `getInitiativeBySlug` |
| `next-project/lib/initiatives-api.ts` | Server-only initiative data access layer backed by mock data | `getInitiativeSummaries`, `getInitiativeDetail` |
| `next-project/lib/initiatives-mappers.ts` | Summary/detail mapper layer for initiative UI view models | `mapInitiativeSummaryToViewModel`, `mapInitiativeDetailToViewModel` |
| `nest-project/src/main.ts` | Backend bootstrap that defines the versioned API boundary | `bootstrap` |
| `nest-project/src/app.module.ts` | Root Nest module that currently wires only the projects feature module | `AppModule` |
| `nest-project/src/projects/projects.controller.ts` | Existing HTTP surface that acts as the backend precedent for initiatives | `ProjectsController` |
| `nest-project/src/projects/projects.service.ts` | Existing projects business layer and transaction boundary | `ProjectsService` |
| `nest-project/src/projects/entities/project.entity.ts` | Existing persisted project model with no initiative relationship | `ProjectEntity` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `next-project/components/initiatives/initiatives-table.tsx` | Renders summary rows and links each initiative to `/initiatives/[slug]` | `app/[locale]/initiatives/page.tsx` |
| `next-project/components/initiatives/initiative-overview.tsx` | Renders description and related-project card or empty state | `app/[locale]/initiatives/[slug]/page.tsx` |
| `next-project/components/initiatives/initiative-work-board.tsx` | Renders progress roll-up and workload counts | `app/[locale]/initiatives/[slug]/work/page.tsx` |
| `next-project/components/initiatives/initiative-documentation-panel.tsx` | Switches between markdown, grouped references, and empty state | `app/[locale]/initiatives/[slug]/documentation/page.tsx` |
| `next-project/lib/projects-api.ts` | Existing HTTP client pattern for a real backend entity | Frontend projects routes; precedent for initiative API client behavior |
| `nest-project/src/projects/projects.module.ts` | Existing feature-module pattern for entities, repositories, services, guard, and storage | `nest-project/src/app.module.ts` |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| `nest-project/src/projects/projects.service.spec.ts` | Projects service behavior and transaction-heavy write flows | No initiative service spec exists |
| `nest-project/test/projects-read.e2e-spec.ts` | Read endpoints for `/projects` and `/projects/:slug` | No initiative read e2e coverage exists |
| `nest-project/test/projects-write.e2e-spec.ts` | Write endpoints under `/projects` | No initiative create/link/write e2e coverage exists |
| `next-project/**/*.{test,spec}.*` | None found | No frontend tests were found for initiative routes, mappers, or components |

### Missing Files
> Files that should exist but don't. Each entry explains why the absence matters.

- `nest-project/src/initiatives/` — **Missing**: no feature module, controller, service, DTOs, entities, or repositories were found for initiatives, so there is no current backend contract for the existing initiative screens.
- `nest-project/test/initiatives-read.e2e-spec.ts` — **Missing**: there is no read-path coverage for a future `/initiatives` or `/initiatives/:slug` API.
- `nest-project/test/initiatives-write.e2e-spec.ts` — **Missing**: there is no coverage for initiative creation or project-link behavior.
- `next-project/app/[locale]/initiatives/actions.ts` — **Missing**: the initiative UI has no mutation surface equivalent to `projects/actions.ts`, which matches the disabled create control on the list page.
- `next-project/**/*.{test,spec}.*` — **Missing**: repository search found no frontend tests, so current initiative behavior has no route/component verification harness.

---

## How It Works

> Evidence-based explanation of the code's behavior. No opinions. No suggestions.
> Cite file:line for every non-trivial claim.

### Entry Point & Data Flow

`next-project/app/[locale]/initiatives/page.tsx:9-13` — The list page loads translations and initiative summaries in parallel, then maps the summaries before rendering.  
→ `next-project/lib/initiatives-api.ts:22-35` — `getInitiativeSummaries()` returns summaries by mapping the exported `initiatives` array in memory, not by calling `fetch()`.  
→ `next-project/components/initiatives/initiatives-table.tsx:29-34` — Each summary row links to `/initiatives/${initiative.slug}`, which makes the slug the route key for the detail experience.  

`next-project/app/[locale]/initiatives/[slug]/layout.tsx:19-33` — The shared detail layout loads the initiative detail plus translations, then builds three tabs: overview, work, and documentation.  
→ `next-project/lib/initiatives-api.ts:38-42` — `getInitiativeDetail` is a cached wrapper around `getInitiativeDetailUncached`.  
→ `next-project/lib/data.ts:888-890` — `getInitiativeBySlug()` resolves detail data through `Array.prototype.find()` on the in-memory `initiatives` array.  
→ `next-project/app/[locale]/initiatives/[slug]/page.tsx:11-19` — The overview route calls the same detail getter and passes the mapped result into `InitiativeOverview`.  
→ `next-project/app/[locale]/initiatives/[slug]/work/page.tsx:12-23` — The work route calls the same detail getter and renders `InitiativeWorkBoard` plus `InitiativeTaskList`.  
→ `next-project/app/[locale]/initiatives/[slug]/documentation/page.tsx:12-23` — The documentation route calls the same detail getter and renders `InitiativeDocumentationPanel`.  

`next-project/lib/initiatives-mappers.ts:80-106` — The detail mapper transforms tasks into `isDone` rows, derives `progressSummary`, rewrites documentation references, and replaces the source `progress` with the derived value.  
→ `next-project/lib/initiatives-mappers.ts:109-146` — `summarizeTasks()` and `deriveProgress()` count task states and calculate progress purely from task completion.  
→ `next-project/components/initiatives/initiative-work-board.tsx:76-97` — Workload counts are computed inline by comparing task assignee/contributor emails to the owner and contributor emails.  
→ `next-project/components/initiatives/initiative-documentation-panel.tsx:26-65` — The documentation panel shows markdown first, then falls back to grouped references, then an empty state.  

`nest-project/src/main.ts:16-20` — The backend exposes versioned routes under the configured global prefix and URI version.  
→ `nest-project/src/app.module.ts:13-28` — Only `ProjectsModule` is registered as a feature module.  
→ `nest-project/src/projects/projects.controller.ts:39-185` — The current HTTP surface covers `/projects` list/detail plus nested write routes under the projects domain.  

### Key Components

**`getInitiativeSummaries`** — `next-project/lib/initiatives-api.ts:22-35`  
- **Does**: Produces list-screen summaries directly from the in-memory `initiatives` array.  
- **Takes**: No arguments.  
- **Returns**: An array with `id`, `slug`, `name`, `summary`, `health`, `progress`, `owner`, `targetDate`, `blockers`, `contributorsCount`, and `relatedProject`.  
- **Assumes**: `initiatives` is already the canonical source of truth for the list.  

**`getInitiativeDetail`** — `next-project/lib/initiatives-api.ts:38-42`  
- **Does**: Resolves one initiative by slug and memoizes the result per request.  
- **Takes**: `slug: string`.  
- **Returns**: `Initiative | null`.  
- **Assumes**: The slug exists in the in-memory array or the caller will handle `null` with `notFound()`.  

**`mapInitiativeDetailToViewModel`** — `next-project/lib/initiatives-mappers.ts:77-106`  
- **Does**: Normalizes one initiative for the UI, including task roll-ups and documentation-reference mapping.  
- **Takes**: `InitiativeDetailApiResponse`.  
- **Returns**: `InitiativeDetailViewModel`.  
- **Assumes**: Task status values stay within `"planned" | "in-progress" | "completed" | "blocked"` and documentation references already match the frontend integration union.  

**`InitiativeOverview`** — `next-project/components/initiatives/initiative-overview.tsx:15-129`  
- **Does**: Renders initiative title, summary, description, properties, and a related-project card or empty state.  
- **Takes**: `initiative: InitiativeDetailViewModel["initiative"]`.  
- **Returns**: The overview screen markup.  
- **Assumes**: `relatedProject` is either `null` or contains a valid `slug` for `/projects/[slug]`.  

**`InitiativeWorkBoard`** — `next-project/components/initiatives/initiative-work-board.tsx:6-102`  
- **Does**: Renders task progress metrics and contributor workload counts.  
- **Takes**: `initiative: InitiativeDetailViewModel["initiative"]`.  
- **Returns**: Work summary cards and workload rows.  
- **Assumes**: Email equality is a stable identity mechanism for owners and contributors.  

**`InitiativeDocumentationPanel`** — `next-project/components/initiatives/initiative-documentation-panel.tsx:14-120`  
- **Does**: Renders markdown content when present, otherwise groups links by integration source, otherwise shows an empty state.  
- **Takes**: `initiativeName`, `markdownContent`, `references`.  
- **Returns**: Documentation UI for one initiative.  
- **Assumes**: Reference `source` values match the `Integration` union and URLs are renderable as anchors.  

**`ProjectsController`** — `nest-project/src/projects/projects.controller.ts:34-185`  
- **Does**: Exposes list, detail, and nested write endpoints for projects.  
- **Takes**: Query params, slugs, DTO payloads, and guard-injected actor data.  
- **Returns**: Project summary/detail DTOs and nested resource responses.  
- **Assumes**: The projects domain is the only entity family currently backed by HTTP in `nest-project`.  

### Call Chain to Bedrock

```text
User request: GET /pt-BR/initiatives/:slug
  → next-project/app/[locale]/initiatives/[slug]/layout.tsx:19-33 — loads initiative detail and tab labels
    → next-project/lib/initiatives-api.ts:38-42 — cached detail getter
      → next-project/lib/data.ts:888-890 — getInitiativeBySlug(slug)
        → next-project/lib/data.ts:516-882 — in-memory initiatives array
          → [external boundary: none; static mock data in server memory]

Frontend HTTP precedent for entity-backed screens
  → next-project/lib/projects-api.ts:144-169 — requestProjectsApi()
    → next-project/lib/projects-api.ts:140-142 — PROJECTS_API_BASE_URL (defaults to http://127.0.0.1:3000/api/v1)
      → nest-project/src/main.ts:16-20 — global prefix + URI versioning
        → nest-project/src/projects/projects.controller.ts:39-65 — GET /projects and GET /projects/:slug
          → nest-project/src/projects/projects.service.ts:75-203 — repository/data-source backed service methods
            → [external boundary: TypeORM DataSource / PostgreSQL]
```

---

## Patterns & Conventions

> How does this area of the codebase work stylistically? What's the "how we do things here"?

### Conventions in Use
| Pattern | Example | Notes |
|---------|---------|-------|
| Locale-prefixed entity routes | `app/[locale]/initiatives/...`, `app/[locale]/projects/...` | Entity UI is routed under `[locale]`, including list and child-tab routes. |
| Shared detail shell with tabs | `next-project/app/[locale]/initiatives/[slug]/layout.tsx:27-33` | Entity detail screens use a common header + tabs pattern. |
| Server-only API helper layer | `next-project/lib/initiatives-api.ts:1-42`, `next-project/lib/projects-api.ts:144-169` | Frontend data loading is abstracted behind server-only helpers. |
| Dedicated mapper layer | `next-project/lib/initiatives-mappers.ts:59-157` | Raw data is mapped into view models before reaching components. |
| Backend feature-module pattern | `nest-project/src/projects/projects.module.ts:36-64` | Controllers, repositories, services, guards, and storage live together per domain. |
| Versioned API boundary | `nest-project/src/main.ts:16-20` | Backend endpoints are expected under a versioned prefix, which the frontend project API client already assumes. |

### Inconsistencies
> Places where this area diverges from project conventions, or where patterns are applied differently than elsewhere.

- `next-project/app/[locale]/initiatives/page.tsx:24-29` exposes a disabled create button, while `next-project/components/projects/create-project-dialog.tsx` has a working create flow for projects; initiatives have no matching mutation surface.
- `next-project/app/[locale]/initiatives/page.tsx:45-70` exposes disabled group/filter/display controls, while the projects backend already has a dedicated list query path and the initiative backend has no equivalent.
- `next-project/lib/data.ts:121-127` models both `projectsCount` and singular `relatedProject`, which describes both a count-based and one-project relationship shape at the same time.
- `next-project/lib/data.ts:807-880` includes an initiative with `projectsCount: 0` and `relatedProject: null`, which diverges from the requested rule that an initiative must not exist without a project.
- `next-project/lib/initiatives-api.ts:22-42` is mock-only, while `next-project/lib/projects-api.ts:140-220` already uses a versioned HTTP client with typed API errors.

---

## Constraints & Risks

> What must the plan account for? What is fragile? What would break if changed?

- **Constraint**: The current initiative create flow is intentionally blocked in the UI and there is no backend initiatives module behind it. — Evidence: `next-project/app/[locale]/initiatives/page.tsx:24-29`, `nest-project/src/app.module.ts:13-28`
- **Constraint**: Initiative detail progress is derived from task states instead of using the stored `progress` field. — Evidence: `next-project/lib/initiatives-mappers.ts:84-96`, `next-project/lib/initiatives-mappers.ts:139-145`
- **Constraint**: The backend versioned API surface currently exists only for projects. — Evidence: `nest-project/src/main.ts:16-20`, `nest-project/src/projects/projects.controller.ts:39-185`
- **Risk**: The mock data already violates the desired invariant because one initiative has no related project. — Evidence: `next-project/lib/data.ts:807-880`
- **Risk**: Workload counts depend on raw email-string equality, so identity drift in email formatting would change UI totals. — Evidence: `next-project/components/initiatives/initiative-work-board.tsx:80-92`
- **Risk**: Documentation references are placeholders, including `url: "#"` values, so the current documentation tab does not exercise a real external-reference contract. — Evidence: `next-project/lib/data.ts:629-645`, `next-project/lib/data.ts:760-784`
- **Risk**: `ProjectEntity` has no initiative relation today, so the backend cannot currently express the requested initiative-to-project invariant in persistence. — Evidence: `nest-project/src/projects/entities/project.entity.ts:92-114`

---

## Open Questions

> What this research could not answer. Each question includes what would resolve it.

| Question | Why it matters | How to answer it |
|----------|---------------|-----------------|
| Can one project own multiple initiatives, or is the relationship one project to one initiative? | Determines whether the backend relation is `ManyToOne` or `OneToOne`, and whether project summaries need initiative counts. | Confirm the intended cardinality with product/domain owners before finalizing the entity model. |
| Should initiative creation accept nested tasks and documentation references in the first POST, or only the core initiative plus a project link/template path? | Changes DTO size, transaction boundaries, and what the disabled create flow must support on day one. | Confirm the first writable scope for the initiative creation flow. |
| Is `projectsCount` still a required field once every initiative must have a project and the detail screen already renders a single `relatedProject` card? | Affects whether summary data keeps a count field, derives it, or removes it from the contract. | Confirm whether the list must represent multi-project relationships or only a single linked project. |

---

---

| Pergunta | Resposta |
|----------|---------|
| Um projeto pode ter várias iniciativas, ou a relação é de um projeto para uma iniciativa? | A relação é de um projeto pode ter várias iniciativas, ou seja, é uma relação `ManyToOne`. |
| A criação de iniciativa deve aceitar tarefas aninhadas e referências de documentação no primeiro POST, ou apenas a iniciativa principal mais um link/template de projeto? | A criação de iniciativa deve aceitar apenas a iniciativa principal mais um link/template de projeto no primeiro POST. Tarefas aninhadas e referências de documentação podem ser adicionadas posteriormente. |
| O campo `projectsCount` ainda é necessário uma vez que toda iniciativa deve ter um projeto e a tela de detalhes já renderiza um cartão de `relatedProject`? | O campo `projectsCount` não é mais necessário, pois cada iniciativa deve ter um projeto e a tela de detalhes já exibe o projeto relacionado. Portanto, o campo pode ser removido do contrato. |

---

## Chain of Evidence

> The full dependency/import chain for the primary scenario, from the outermost entry point to the deepest boundary. This is the "flight recorder" of the system — useful for tracing back from a failure.

```text
[External trigger: user opens /pt-BR/initiatives]
  → next-project/app/[locale]/initiatives/page.tsx:9-13    (loads translations and initiative summaries)
    → next-project/lib/initiatives-api.ts:22-35            (maps in-memory initiatives into summary DTOs)
      → next-project/lib/data.ts:516-882                   (static initiative records)
        → next-project/components/initiatives/initiatives-table.tsx:29-34
          (links rows to /initiatives/[slug])

[External trigger: user opens /pt-BR/initiatives/:slug]
  → next-project/app/[locale]/initiatives/[slug]/layout.tsx:19-33
    → next-project/lib/initiatives-api.ts:38-42            (cached detail lookup)
      → next-project/lib/data.ts:888-890                   (linear search by slug)
        → next-project/lib/initiatives-mappers.ts:80-106   (task/document/progress view-model mapping)
          → next-project/app/[locale]/initiatives/[slug]/page.tsx:11-19
          → next-project/app/[locale]/initiatives/[slug]/work/page.tsx:12-23
          → next-project/app/[locale]/initiatives/[slug]/documentation/page.tsx:12-23
            → [boundary: none; all initiative data still resolves from server-memory mocks]

[Backend precedent for entity-backed screens]
  → next-project/lib/projects-api.ts:144-169               (HTTP request helper)
    → next-project/lib/projects-api.ts:140-142             (PROJECTS_API_BASE_URL → /api/v1)
      → nest-project/src/main.ts:16-20                     (global prefix + URI versioning)
        → nest-project/src/projects/projects.controller.ts:39-185
          → nest-project/src/projects/projects.service.ts:75-203
            → [boundary: TypeORM DataSource / PostgreSQL]
```
