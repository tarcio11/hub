# Research: Initiative screens

**Date**: 2026-05-06 20:35  
**Researched by**: Claude (rpi-research)  
**Status**: Complete  
**Informs**: Plan for initiative screens covering documentation, progress, tasks, owners, contributors, deadlines, and optional related projects, using the existing Next.js design system and current screens as precedents.

---

## Summary

> The current initiative area in `next-project/` is limited to a single list page backed by mock data, while the project area already contains the strongest reusable patterns for list screens, tabbed detail shells, documentation, activity/progress surfaces, dialogs, mutation flows, and API/view-model separation. The most important finding is that the initiative domain model currently does not contain the data needed for the requested screens: `Initiative` only has `owner`, `progress`, `projectsCount`, and `blockers`, with no tasks, documentation, contributors, or related-project relationship fields. Planning can therefore reuse the visual and structural patterns from projects, but it cannot assume the initiative feature already has matching routes, components, or contracts.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `next-project/app/[locale]/initiatives/page.tsx` | Current initiative list screen with a read-only grid of initiatives | `InitiativesPage` |
| `next-project/lib/data.ts` | Mock domain models and fixture data for initiatives and projects | `Initiative`, `initiatives`, `Project`, `projects` |
| `next-project/app/[locale]/projects/page.tsx` | Mature list-screen precedent backed by API data | `ProjectsPage` |
| `next-project/app/[locale]/projects/[slug]/layout.tsx` | Shared project detail shell with breadcrumbs and tabs | `ProjectLayout` |
| `next-project/app/[locale]/projects/[slug]/page.tsx` | Project overview precedent | `ProjectOverviewPage` |
| `next-project/app/[locale]/projects/[slug]/activity/page.tsx` | Project activity/progress precedent | `ProjectActivityPage` |
| `next-project/app/[locale]/projects/[slug]/documentation/page.tsx` | Project documentation precedent | `ProjectDocumentationPage` |
| `next-project/lib/projects-api.ts` | Existing API client and DTO contracts for entity screens | `getProjectSummaries`, `getProjectDetail`, `ProjectsApiError`, DTO interfaces |
| `next-project/lib/projects-mappers.ts` | Existing API-to-view-model mapping layer | `mapProjectSummaryToProjectsTableRow`, `mapProjectDetailToViewModel` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `next-project/components/page-header.tsx` | Shared breadcrumb/action header | Initiative list page, project list/detail pages |
| `next-project/components/project-tabs.tsx` | Shared tab navigation pattern | `projects/[slug]/layout.tsx` |
| `next-project/components/projects-table.tsx` | Dense table/list rendering pattern | `projects/page.tsx` |
| `next-project/components/project-properties.tsx` | Metadata chip pattern | `projects/[slug]/page.tsx` |
| `next-project/components/latest-update.tsx` | Latest update card pattern | `projects/[slug]/page.tsx` |
| `next-project/components/projects/project-activity-panel.tsx` | Timeline/composer pattern for progress-like updates | `projects/[slug]/activity/page.tsx` |
| `next-project/components/projects/create-project-dialog.tsx` | Dialog + server-action mutation pattern | `projects/page.tsx` |
| `next-project/components/projects/project-documentation-actions.tsx` | Documentation actions precedent | `projects/[slug]/documentation/page.tsx` |
| `next-project/components/doc-viewer.tsx` | Markdown documentation viewer precedent | `projects/[slug]/documentation/page.tsx` |
| `next-project/components/app-sidebar.tsx` | Sidebar navigation that already treats `/initiatives/*` as active | App shell |
| `next-project/components/command-menu.tsx` | Command menu navigation that already links to `/initiatives/[slug]` | App shell |
| `next-project/app/[locale]/design-system/page.tsx` | Visual-language showcase for tokens, typography, density, and component patterns | Design system reference |
| `next-project/styles/globals.css` | CSS token source for colors, radii, and semantic surfaces | Entire app |
| `next-project/messages/pt-BR.json` | Existing initiative/project translations and namespaces | Entire app |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| None found. | None found. | No frontend tests were found for initiative routes, project routes, list components, dialog flows, or mapper behavior. |

### Missing Files
> Files that should exist but don't. Each entry explains why the absence matters.

- `next-project/app/[locale]/initiatives/[slug]/page.tsx` — **Missing**: `components/command-menu.tsx:69-74` already links users to `/initiatives/${i.slug}`, but `app/[locale]/initiatives` currently contains only `page.tsx`; there is no initiative detail surface to receive that navigation.
- `next-project/app/[locale]/initiatives/[slug]/layout.tsx` — **Missing**: projects use a dedicated detail shell in `app/[locale]/projects/[slug]/layout.tsx:13-83`, but there is no equivalent shell for initiative tabs, shared breadcrumbs, or right-side actions.
- `next-project/components/initiatives/` — **Missing**: there are project-scoped feature components in `next-project/components/projects/`, but no initiative-specific list, properties, tasks, progress, documentation, or creation components.
- `next-project/lib/initiatives-api.ts` — **Missing**: projects already use `next-project/lib/projects-api.ts:140-239` to fetch list/detail data and map API failures, but initiatives have no API client layer.
- `next-project/lib/initiatives-mappers.ts` — **Missing**: projects already normalize backend DTOs in `next-project/lib/projects-mappers.ts:43-197`, but initiatives have no mapping layer for list/detail screens.
- `next-project/app/[locale]/initiatives/actions.ts` — **Missing**: project creation, activity, docs, repositories, and architecture mutations live in `next-project/app/[locale]/projects/actions.ts:13-285`, but there is no initiative mutation surface for creation, tasks, progress updates, or documentation updates.
- `next-project/**/*.{test,spec}.*` — **Missing**: repository search found no frontend test files, which leaves all initiative planning precedents and future initiative screens without existing UI test patterns.

---

## How It Works

> Evidence-based explanation of the code's behavior. No opinions. No suggestions.
> Cite file:line for every non-trivial claim.

### Entry Point & Data Flow

`next-project/app/[locale]/initiatives/page.tsx:8-87` — The current initiative area starts at `InitiativesPage`, which reads translations from the `initiatives` and `statusIcons` namespaces and renders a grid by iterating the imported `initiatives` array.  
→ `next-project/lib/data.ts:72-83` — `Initiative` currently includes only `id`, `slug`, `name`, `summary`, `health`, `progress`, `owner`, `targetDate`, `projectsCount`, and `blockers`.  
→ `next-project/lib/data.ts:471-508` — The initiative dataset is a fixed in-memory array of three records; none of the records include documentation references, task collections, additional contributors, or a related project object.  
→ `next-project/app/[locale]/initiatives/page.tsx:18-24` — The header exposes a “Nova iniciativa” icon button, but it is only a button element with no dialog, link, or action handler attached.  

`next-project/app/[locale]/projects/page.tsx:9-14` — The project list is the most complete list-screen precedent: it loads translations and `getProjectSummaries()` in parallel, then maps the backend DTOs for rendering.  
→ `next-project/lib/projects-api.ts:172-181` — `getProjectSummaries()` fetches `/projects` through `requestProjectsApi`.  
→ `next-project/lib/projects-mappers.ts:43-60` — `mapProjectSummaryToProjectsTableRow()` converts backend summary data into the shape consumed by the table, including `latestUpdateDate` and `documentsCount`.  
→ `next-project/components/projects-table.tsx:24-127` — `ProjectsTable` renders a dense operational grid with icons, lead avatar, target date, document count, and progress bar, and links each row to `/projects/[slug]`.  

`next-project/app/[locale]/projects/[slug]/layout.tsx:13-83` — The project detail shell fetches one project by slug, builds tab definitions for overview, activity, documentation, architecture, and repositories, and wraps all child routes with shared breadcrumbs and toolbar actions.  
→ `next-project/app/[locale]/projects/[slug]/page.tsx:17-103` — The overview screen uses `mapProjectDetailToViewModel()` to render a title block, metadata chips, latest update, description, progress summary, and milestone list.  
→ `next-project/app/[locale]/projects/[slug]/activity/page.tsx:10-23` — The activity route passes raw activity data into `ProjectActivityPanel`.  
→ `next-project/components/projects/project-activity-panel.tsx:50-260` — `ProjectActivityPanel` provides the app's current precedent for update/comment/reaction composition, switching between modes and sending mutations through project server actions.  
→ `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:31-49` — The documentation route renders `DocViewer` when a markdown document exists.  
→ `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:53-127` — When markdown content is absent, the same route groups external documents by integration source and renders them as list rows.  
→ `next-project/components/doc-viewer.tsx:85-127` — `DocViewer` is the current documentation-heavy layout precedent, with a prose area and optional sidebar/TOC columns.  

### Key Components

**`InitiativesPage`** — `next-project/app/[locale]/initiatives/page.tsx:8-87`  
- **Does**: Renders the only initiative screen currently in the app.  
- **Takes**: No props; reads `initiatives` from `@/lib/data` and translations from `next-intl`.  
- **Returns**: A read-only list/grid with name, health, owner, target date, and progress columns.  
- **Assumes**: Initiative data is present in memory and already formatted for UI use.  

**`Initiative`** — `next-project/lib/data.ts:72-83`  
- **Does**: Defines the current initiative domain shape used by the UI.  
- **Takes**: None; it is a TypeScript interface.  
- **Returns**: None; it constrains the fixture structure used by `initiatives`.  
- **Assumes**: `progress` is a direct numeric field and `owner` is a single string, not a structured person or collection.  

**`ProjectsPage`** — `next-project/app/[locale]/projects/page.tsx:9-69`  
- **Does**: Loads project summaries and renders the app's mature list-screen pattern.  
- **Takes**: No props; reads translations and backend data.  
- **Returns**: Shared list chrome plus `ProjectsTable`.  
- **Assumes**: Project summaries are available from the backend and can be mapped into table rows.  

**`ProjectsTable`** — `next-project/components/projects-table.tsx:24-127`  
- **Does**: Renders a multi-column list row pattern with iconography, avatars, dates, and progress.  
- **Takes**: `projects: ProjectsTableRow[]`.  
- **Returns**: Clickable rows linking to entity detail pages.  
- **Assumes**: Each row has a `slug`, `lead`, `latestUpdateDate`, and `documentsCount`.  

**`ProjectLayout`** — `next-project/app/[locale]/projects/[slug]/layout.tsx:13-83`  
- **Does**: Establishes the current pattern for a shared detail-route shell with tabs.  
- **Takes**: `children` and route `params`.  
- **Returns**: `PageHeader`, `ProjectTabs`, and a child outlet.  
- **Assumes**: The project exists; otherwise it calls `notFound()`.  

**`mapProjectDetailToViewModel`** — `next-project/lib/projects-mappers.ts:62-99`  
- **Does**: Normalizes project detail DTOs into a view model with formatted dates, filtered documents, and a synthesized latest update.  
- **Takes**: `ProjectDetailApiResponse`.  
- **Returns**: `ProjectDetailViewModel`.  
- **Assumes**: Backend enum-like strings align with the frontend unions defined in `lib/data.ts`.  

**`ProjectActivityPanel`** — `next-project/components/projects/project-activity-panel.tsx:50-260`  
- **Does**: Renders a timeline and composer for updates/comments/reactions.  
- **Takes**: `slug`, `createdAt`, `leadEmail`, `health`, `entries`.  
- **Returns**: An interactive activity surface backed by server actions.  
- **Assumes**: The caller provides raw activity entries in backend DTO form and the mutation endpoints exist.  

**`ProjectDocumentationPage`** — `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:18-129`  
- **Does**: Chooses between markdown documentation and grouped external documents.  
- **Takes**: Route `params`; loads project detail and translations.  
- **Returns**: Either a `DocViewer` surface or grouped external-reference sections.  
- **Assumes**: A markdown document is identified by `kind === "markdown"` and `content` is non-null.  

### Call Chain to Bedrock

```text
User request: GET /pt-BR/initiatives
  → next-project/app/[locale]/initiatives/page.tsx:8-87 — renders initiative list
    → next-project/lib/data.ts:471-508 — reads `initiatives`
      → [external boundary: none; in-memory mock array]

User request: GET /pt-BR/projects/:slug
  → next-project/app/[locale]/projects/[slug]/layout.tsx:13-83 — loads project detail shell
    → next-project/lib/projects-api.ts:184-195 — `getProjectDetail`
      → next-project/lib/projects-api.ts:144-169 — `requestProjectsApi`
        → next-project/lib/projects-api.ts:140-142 — reads `PROJECTS_API_BASE_URL`
          → [external boundary: HTTP fetch to `${PROJECTS_API_BASE_URL}/projects/:slug`]
```

---

## Patterns & Conventions

> How does this area of the codebase work stylistically? What's the "how we do things here"?

### Conventions in Use
| Pattern | Example | Notes |
|---------|---------|-------|
| Locale-prefixed App Router routes | `app/[locale]/projects/...` and `app/[locale]/initiatives/page.tsx` | Existing screens live under `[locale]`; route structure is part of the UI contract. |
| Shared top chrome | `next-project/components/page-header.tsx:22-37` | Breadcrumb/action header is reused across list and detail pages. |
| Dense operational list grids | `next-project/app/[locale]/initiatives/page.tsx:36-50`, `next-project/components/projects-table.tsx:30-47` | List screens use explicit CSS grid templates, compact rows, and hover states. |
| Tabbed detail shells | `next-project/components/project-tabs.tsx:18-44`, `next-project/app/[locale]/projects/[slug]/layout.tsx:21-28` | Mature entity detail screens are split into subroutes with tabs. |
| Metadata via small chips | `next-project/components/project-properties.tsx:31-87` | Status, priority, people, dates, and resources are rendered as compact chip/button surfaces. |
| Progress bar + numeric label | `next-project/app/[locale]/initiatives/page.tsx:76-80`, `next-project/app/[locale]/projects/[slug]/page.tsx:67-74` | Progress is consistently shown as a thin bar plus a right-aligned percentage. |
| Client dialog/panel + server action mutation | `next-project/components/projects/create-project-dialog.tsx:74-104`, `next-project/app/[locale]/projects/actions.ts:13-285`, `next-project/lib/projects-mutation-state.ts:1-15` | Mutations currently use client components, server actions, and a shared error-key state shape. |
| Documentation can be markdown-first or link-first | `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:31-49`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:53-127` | The current documentation precedent supports both rendered prose and grouped references. |
| Token-driven visual system | `next-project/styles/globals.css:6-125`, `next-project/app/[locale]/design-system/page.tsx:34-89`, `next-project/app/[locale]/design-system/page.tsx:166-215` | Colors, surfaces, spacing, and visual tone come from semantic CSS variables and a dedicated showcase page. |
| Namespaced translations | `next-project/messages/pt-BR.json:103-198` | Initiative and project screens already have separate i18n namespaces. |

### Inconsistencies
> Places where this area diverges from project conventions, or where patterns are applied differently than elsewhere.

- `next-project/components/command-menu.tsx:69-74` links each initiative to `/initiatives/${i.slug}`, but `next-project/app/[locale]/initiatives` currently contains only `page.tsx`; navigation anticipates a detail route that does not exist.
- `next-project/app/[locale]/initiatives/page.tsx:18-24` shows a “Nova iniciativa” icon button, but unlike `next-project/components/projects/create-project-dialog.tsx:107-235`, there is no initiative dialog or mutation path behind it.
- `next-project/app/[locale]/initiatives/page.tsx:46-82` renders initiatives directly from mock data, while the project area already uses API DTOs plus mappers in `next-project/lib/projects-api.ts:172-239` and `next-project/lib/projects-mappers.ts:43-197`.
- `next-project/components/project-properties.tsx:54-62` includes a hardcoded `Tarcio` chip in addition to the dynamic `lead`, so the current people-role precedent is not fully data-driven.

---

## Constraints & Risks

> What must the plan account for? What is fragile? What would break if changed?

- **Constraint**: The current initiative domain model does not include documentation, tasks, contributors/actors, or related-project fields. — Evidence: `next-project/lib/data.ts:72-83`
- **Constraint**: Initiative progress is currently modeled as a direct numeric field, not a roll-up derived from task state. — Evidence: `next-project/lib/data.ts:77-82`, `next-project/app/[locale]/initiatives/page.tsx:76-80`
- **Constraint**: The only existing initiative screen is list-only and mock-backed, so there is no current initiative API, mapper, or mutation precedent to extend directly. — Evidence: `next-project/app/[locale]/initiatives/page.tsx:6-10`, `next-project/lib/data.ts:471-508`
- **Constraint**: Project detail behavior depends on a shared route shell with tabs; mirroring that structure for initiatives would require new routes, not just new components. — Evidence: `next-project/app/[locale]/projects/[slug]/layout.tsx:21-28`, `next-project/components/project-tabs.tsx:18-44`
- **Risk**: Existing navigation already routes users toward non-existent initiative detail URLs, so adding more initiative affordances without resolving routing would deepen a broken path. — Evidence: `next-project/components/command-menu.tsx:69-74`, `next-project/components/app-sidebar.tsx:32-35`
- **Risk**: Reusing the current mutation pattern for tasks/progress may be too coarse if those screens need richer validation or partial-failure states, because project mutations currently collapse errors into four keys only. — Evidence: `next-project/lib/projects-mutation-state.ts:1-15`, `next-project/app/[locale]/projects/actions.ts:255-285`
- **Risk**: The current people-role precedent is ambiguous because `ProjectProperties` mixes a dynamic lead with a hardcoded person chip, which weakens it as a direct template for owners vs. contributors. — Evidence: `next-project/components/project-properties.tsx:41-62`
- **Risk**: No frontend tests were found, so there is no established verification harness for routing, list behavior, dialogs, or initiative task/progress interactions. — Evidence: No files matched `next-project/**/*.{test,spec}.*` during repository search.

---

## Open Questions

> What this research could not answer. Each question includes what would resolve it.

| Question | Why it matters | How to answer it |
|----------|---------------|-----------------|
| Should initiative detail follow the same tabbed subroute structure as projects, or remain a single long screen? | Determines route architecture, header/tab reuse, and whether documentation/progress/tasks live in separate URLs. | Confirm product/UX direction during planning, using `projects/[slug]/layout.tsx` as the existing precedent. |
| Is the project relationship one optional linked project or a one-to-many set? | The user described “uma iniciativa pode muito bem ter um projeto atrelado”, while the current mock model only exposes `projectsCount`. | Define the desired initiative-to-project cardinality before shaping detail screens or data contracts. |
| Should initiative progress be editable directly, or only computed from task completion? | The requested behavior says tasks roll up progress, but the current model stores `progress` as a standalone number. | Define the source-of-truth rule for progress during planning. |
| Should initiative documentation follow the current markdown-first project pattern, the grouped-link pattern, or both? | The app already supports both documentation modes for projects, but initiative requirements only say “documentacao da iniciativa”. | Decide which documentation mode the first initiative screens need to show. |
| How should owners differ from the people acting on the initiative in the data model and UI? | The requested screens need both concepts, but current precedents only expose `owner` as a string for initiatives and `lead` for projects. | Define role semantics and data shape during planning. |

---

## Chain of Evidence

> The full dependency/import chain for the primary scenario, from the outermost entry point to the deepest boundary. This is the "flight recorder" of the system — useful for tracing back from a failure.

```text
[External trigger: user opens /pt-BR/initiatives]
  → next-project/app/[locale]/initiatives/page.tsx  (renders the current initiative list)
    → next-project/components/page-header.tsx       (shared header chrome)
    → next-project/components/status-icons.tsx      (health icon + label rendering)
    → next-project/components/ui/progress           (progress bar)
    → next-project/lib/data.ts                      (initiative fixtures + `Initiative` shape)
      → [boundary: in-memory mock data, no API call]

[External trigger: user opens /pt-BR/projects/:slug]
  → next-project/app/[locale]/projects/[slug]/layout.tsx   (shared detail shell + tabs)
    → next-project/lib/projects-api.ts                     (`getProjectDetail`)
      → next-project/lib/projects-api.ts                   (`requestProjectsApi`)
        → next-project/lib/projects-api.ts                 (`getProjectsApiBaseUrl`)
          → [boundary: environment variable + HTTP fetch]
    → next-project/app/[locale]/projects/[slug]/page.tsx   (overview precedent)
      → next-project/lib/projects-mappers.ts               (view-model mapping)
      → next-project/components/project-properties.tsx     (metadata chips)
      → next-project/components/latest-update.tsx          (latest update card)
    → next-project/app/[locale]/projects/[slug]/activity/page.tsx
      → next-project/components/projects/project-activity-panel.tsx
        → next-project/app/[locale]/projects/actions.ts    (update/comment/reaction mutations)
    → next-project/app/[locale]/projects/[slug]/documentation/page.tsx
      → next-project/components/doc-viewer.tsx             (markdown doc viewer)
      → next-project/components/projects/project-documentation-actions.tsx
```
