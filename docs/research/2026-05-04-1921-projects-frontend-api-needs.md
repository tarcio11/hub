# Research: Projects frontend screens and implied API needs

**Date**: 2026-05-04 19:21  
**Researched by**: Claude (rpi-research)  
**Status**: Complete  
**Informs**: API planning for the `next-project` projects screens and their backend data contracts

---

## Summary

> The `next-project/app/[locale]/projects/` area is a fully rendered frontend feature backed only by local mock data in `next-project/lib/data.ts:85-469` and one hard-coded markdown lookup in `next-project/lib/project-documentation.ts:1-279`. Today the UI already expresses six distinct data surfaces - projects list, project overview, latest activity, documentation, repositories, and architecture - plus several implied mutations such as creating comments, linking repositories, and adding documents or notes, but there are no API calls, route handlers, or documented contracts anywhere in the repo. The single most important thing to know before planning is that the backend shape is already strongly implied by what the screens render, even though no explicit API specification exists yet.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `next-project/app/[locale]/projects/page.tsx` | Projects list page with static controls and the projects table | `ProjectsPage` |
| `next-project/app/[locale]/projects/[slug]/layout.tsx` | Shared detail layout with breadcrumbs and tab navigation | `ProjectLayout` |
| `next-project/app/[locale]/projects/[slug]/page.tsx` | Overview tab for a project | `ProjectOverviewPage` |
| `next-project/app/[locale]/projects/[slug]/activity/page.tsx` | Activity tab with composer shell and latest update card | `ProjectActivityPage` |
| `next-project/app/[locale]/projects/[slug]/documentation/page.tsx` | Documentation tab with markdown viewer or grouped references | `ProjectDocumentationPage` |
| `next-project/app/[locale]/projects/[slug]/repositories/page.tsx` | Repositories tab with repo cards and metrics | `ProjectRepositoriesPage` |
| `next-project/app/[locale]/projects/[slug]/architecture/page.tsx` | Architecture tab with note cards and empty state | `ProjectArchitecturePage` |
| `next-project/lib/data.ts` | Central mock data model for projects and related records | `Project`, `DocumentRef`, `RepoRef`, `ArchitectureNote`, `LatestUpdate`, `projects`, `getProjectBySlug` |
| `next-project/lib/project-documentation.ts` | Hard-coded markdown content by project slug | `DEFAULT_PROJECT_DOCUMENTATION_SLUG`, `getProjectDocumentationContent` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `next-project/components/projects-table.tsx` | Renders summary rows for all projects | `projects/page.tsx` |
| `next-project/components/project-tabs.tsx` | Renders tab navigation for detail routes | `projects/[slug]/layout.tsx` |
| `next-project/components/project-properties.tsx` | Renders status/priority/lead/date/resources chips | `projects/[slug]/page.tsx` |
| `next-project/components/latest-update.tsx` | Renders the latest update card | `projects/[slug]/page.tsx` |
| `next-project/components/status-icons.tsx` | Maps enums to icons and labels | table, properties, activity, documentation, architecture |
| `next-project/components/page-header.tsx` | Shared header shell for list and detail | `projects/page.tsx`, `projects/[slug]/layout.tsx` |
| `next-project/components/doc-viewer.tsx` | Markdown rendering with TOC/sidebar | `projects/[slug]/documentation/page.tsx` |
| `next-project/components/ui/progress.tsx` | Progress bar | list and overview |
| `next-project/components/ui/empty.tsx` | Empty-state primitives | repositories and architecture |
| `next-project/i18n/routing.ts` | Locale-aware navigation helpers | table and tabs |
| `next-project/messages/pt-BR.json` | UI text inventory for projects screens | all projects screens/components |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| None found. | No automated tests exist for the projects area. | List rendering, slug lookup failure, tabs, document grouping, markdown rendering, repositories, architecture, activity composer, and all implied mutations are unverified. |

### Missing Files
> Files that should exist but don't. Each entry explains why the absence matters.

- `next-project/app/[locale]/projects/loading.tsx` — **Missing**: no loading state for the list screen. This means the user experience for future async data fetching is undefined.
- `next-project/app/[locale]/projects/[slug]/loading.tsx` — **Missing**: no loading state for detail tabs. This matters because every detail view will need an async strategy once data stops being local.
- `next-project/app/[locale]/projects/error.tsx` or `next-project/app/[locale]/projects/[slug]/error.tsx` — **Missing**: route-level error boundaries are absent. This means only the `notFound()` path is represented today.
- `next-project/**/*.test.tsx` / `next-project/**/*.spec.tsx` for the projects area — **Missing**: no test coverage exists. This means the current screen behavior and future API wiring are unverified by automation.
- Project-specific contract documentation under `docs/` — **Missing**: no repository document describes the data or API contract expected by the projects screens. This means backend planning must infer requirements from UI code.

---

## How It Works

> Evidence-based explanation of the code's behavior. No opinions. No suggestions.
> Cite file:line for every non-trivial claim.

### Entry Point & Data Flow

`next-project/app/[locale]/projects/page.tsx:3-5` — the list page imports `ProjectsTable` and the `projects` array directly from `@/lib/data`, with no fetch layer or API client.  
→ `next-project/app/[locale]/projects/page.tsx:56-58` — the page passes the entire `projects` array into `ProjectsTable`.  
→ `next-project/components/projects-table.tsx:40-45` — the table iterates over every project and links each row to `/projects/${project.slug}`.  
→ `next-project/components/projects-table.tsx:68-120` — the list view consumes `project.health`, `project.latestUpdate.date`, `project.priority`, `project.lead`, `project.targetDate`, `project.documents.length`, and `project.progress`, so those fields are already required by the UI.  
→ `next-project/app/[locale]/projects/[slug]/layout.tsx:13-16` — every detail route resolves `params.slug`, calls `getProjectBySlug(slug)`, and returns `notFound()` when the slug is absent.  
→ `next-project/lib/data.ts:510-512` — `getProjectBySlug` is a local `projects.find((p) => p.slug === slug)` lookup against the in-memory array.  
→ `next-project/app/[locale]/projects/[slug]/page.tsx:30-77` — the overview tab renders `project.name`, `project.summary`, `project.description`, `project.progress`, `project.issuesCount`, and `project.documents.length`, then delegates metadata and update rendering to `ProjectProperties` and `LatestUpdate`.  
→ `next-project/components/project-properties.tsx:26-80` — the properties/resources block consumes `project.status`, `project.priority`, `project.lead`, `project.targetDate`, and `project.integrations`.  
→ `next-project/components/latest-update.tsx:13-89` — the latest update card consumes `project.latestUpdate.health`, `author`, `authorEmail`, `date`, and `body`.  
→ `next-project/app/[locale]/projects/[slug]/activity/page.tsx:26-123` — the activity tab reuses the same latest update fields and adds a presentational composer, but it does not load a separate activity collection.  
→ `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:19-21` — the documentation tab first checks `getProjectDocumentationContent(project.slug)` and renders `DocViewer` when markdown exists.  
→ `next-project/lib/project-documentation.ts:3-279` — only the `auth-service` slug has full markdown content today.  
→ `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:27-98` — when there is no markdown content, the page groups `project.documents` by `doc.source` and renders each reference as an external link with `title`, optional `author`, and `updatedAt`.  
→ `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:18-88` — the repositories tab either shows an empty state or renders cards from `project.repos`, consuming `org`, `name`, `description`, `stars`, `openPRs`, `defaultBranch`, and `url`.  
→ `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:20-76` — the architecture tab either shows an empty state or renders `project.architecture`, consuming `title`, `summary`, `source`, and `updatedAt`.

### Key Components

**`getProjectBySlug`** — `next-project/lib/data.ts:510-512`  
- **Does**: Looks up a single project by slug in the local `projects` array.  
- **Takes**: `slug: string`  
- **Returns**: `Project | undefined`  
- **Assumes**: the in-memory array is authoritative and slugs are unique.  

**`ProjectsTable`** — `next-project/components/projects-table.tsx:23-145`  
- **Does**: Renders the list screen summary for every project row.  
- **Takes**: `projects: Project[]`  
- **Returns**: a linked list of rows with health, priority, lead, date, docs count, and progress.  
- **Assumes**: each project has enough data to render all list columns synchronously.  

**`ProjectOverviewPage`** — `next-project/app/[locale]/projects/[slug]/page.tsx:9-81`  
- **Does**: Renders the overview tab for one project.  
- **Takes**: `params: Promise<{ slug: string }>`  
- **Returns**: title block, properties/resources, latest update, description, and progress section.  
- **Assumes**: slug lookup succeeds or the route becomes a 404.  

**`ProjectDocumentationPage`** — `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:10-101`  
- **Does**: Chooses between full markdown documentation and grouped document references.  
- **Takes**: `params: Promise<{ slug: string }>`  
- **Returns**: `DocViewer` or grouped lists by integration source.  
- **Assumes**: one slug can map to a long-form markdown document while the rest rely on `documents[]`.  

**`ProjectRepositoriesPage`** — `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:7-91`  
- **Does**: Renders linked repositories or an empty state.  
- **Takes**: `params: Promise<{ slug: string }>`  
- **Returns**: repo cards with metrics and external links.  
- **Assumes**: repository metadata and counts already exist in the frontend model.  

**`ProjectActivityPage`** — `next-project/app/[locale]/projects/[slug]/activity/page.tsx:14-126`  
- **Does**: Renders a composer shell plus the latest update.  
- **Takes**: `params: Promise<{ slug: string }>`  
- **Returns**: comment/update toggle shell, latest update card, creation log line.  
- **Assumes**: a single `latestUpdate` record is enough to represent the activity view today.  

### Call Chain to Bedrock

```text
User request /pt-BR/projects/:slug/documentation
  -> next-project/app/[locale]/projects/[slug]/layout.tsx:13-27 - resolves slug, reads project, builds tabs
    -> next-project/lib/data.ts:510-512 - finds project in the local array
  -> next-project/app/[locale]/projects/[slug]/documentation/page.tsx:15-21 - reads the same project again and checks for markdown content
    -> next-project/lib/project-documentation.ts:3-279 - returns markdown only for "auth-service"
      -> next-project/components/doc-viewer.tsx - renders markdown with custom components
        -> [external boundary: `react-markdown`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings`]

Alternative non-markdown path
  -> next-project/app/[locale]/projects/[slug]/documentation/page.tsx:27-98 - groups local `project.documents` by `source`
    -> next-project/components/status-icons.tsx:146-174 - maps integration enum values to icon/label
      -> [external boundary: `lucide-react`, `next-intl`]

```

---

## Patterns & Conventions

> How does this area of the codebase work stylistically? What's the "how we do things here"?

### Conventions in Use
| Pattern | Example | Notes |
|---------|---------|-------|
| Locale-prefixed App Router routes | `app/[locale]/projects/...` | Consistent with the app-wide `next-intl` setup. |
| Server/client translation split | `getTranslations()` in pages/layouts, `useTranslations()` in client/components | Seen in `projects/[slug]/page.tsx:18`, `projects/[slug]/layout.tsx:18`, `components/projects-table.tsx:24-25`, `components/latest-update.tsx:15-16`. |
| Central mock data layer | `next-project/lib/data.ts` exports both types and data | The projects feature reads directly from this file instead of an API client. |
| Enum-to-icon/label helpers | `healthLabel`, `priorityLabel`, `integrationLabel` | `next-project/components/status-icons.tsx:47-174` centralizes visual mappings. |
| Dense header + action controls | `PageHeader` plus icon buttons and list/detail controls | Present in `projects/page.tsx:11-54` and `projects/[slug]/layout.tsx:28-67`. |
| Empty-state primitives for empty collections | `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription` | Used by repositories and architecture tabs. |
| Markdown viewer for rich docs | `DocViewer` route path | Used when a project slug has first-party markdown content. |

### Inconsistencies
> Places where this area diverges from project conventions, or where patterns are applied differently than elsewhere.

- Hard-coded workspace/person labels appear in the detail breadcrumb and property chips instead of coming from project data (`next-project/app/[locale]/projects/[slug]/layout.tsx:33-42`, `next-project/components/project-properties.tsx:47-55`).
- The repositories subtitle says READMEs and pull requests are "pulled live" even though the page only renders mock fields from `lib/data.ts` (`next-project/app/[locale]/projects/[slug]/repositories/page.tsx:38-48`, `next-project/lib/data.ts:33-42` and project repo entries).
- The documentation tab has two distinct content models - full markdown and grouped references - with no documented contract describing when each model should be returned (`next-project/app/[locale]/projects/[slug]/documentation/page.tsx:19-35`, `next-project/lib/project-documentation.ts:3-279`).
- The documentation list path has no empty-state branch when `project.documents` is empty; it would render the page shell without any sections (`next-project/app/[locale]/projects/[slug]/documentation/page.tsx:27-98`).

---

## Constraints & Risks

> What must the plan account for? What is fragile? What would break if changed?

- **Constraint**: All projects screens depend on a synchronous local `Project` shape defined in one file. Any backend contract will need to satisfy the list, overview, activity, documentation, repositories, and architecture fields already consumed by the UI. — Evidence: `next-project/lib/data.ts:52-70`, `next-project/components/projects-table.tsx:68-120`, `next-project/app/[locale]/projects/[slug]/page.tsx:30-77`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:27-98`, `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:51-88`, `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:59-75`
- **Constraint**: Every detail route performs its own slug lookup instead of sharing fetched data. A real API-backed version will need to account for repeated reads or a shared cache/loading strategy. — Evidence: `next-project/app/[locale]/projects/[slug]/layout.tsx:13-16`, `next-project/app/[locale]/projects/[slug]/page.tsx:14-16`, `next-project/app/[locale]/projects/[slug]/activity/page.tsx:19-21`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:15-17`, `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:12-14`, `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:13-15`
- **Constraint**: The activity UI implies comment and reaction actions, but the current data model only exposes `latestUpdate`, not an activity collection or comment thread. — Evidence: `next-project/lib/data.ts:16-22`, `next-project/app/[locale]/projects/[slug]/activity/page.tsx:26-123`, `next-project/components/latest-update.tsx:74-88`
- **Constraint**: The documentation UI supports both native markdown content and external document references grouped by integration source. — Evidence: `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:19-35`, `68-98`, `next-project/lib/project-documentation.ts:3-279`, `next-project/lib/data.ts:24-31`
- **Risk**: `getProjectBySlug` is an unvalidated linear lookup by slug, so malformed or duplicated slugs would fail only at render time. — Evidence: `next-project/lib/data.ts:510-512`
- **Risk**: Multiple visible actions already exist in the UI with no backing contract or handler, so the eventual API scope is broader than read-only endpoints. — Evidence: `next-project/app/[locale]/projects/page.tsx:17-23`, `next-project/app/[locale]/projects/[slug]/page.tsx:71-77`, `next-project/components/latest-update.tsx:29-35`, `74-88`, `next-project/components/project-properties.tsx:74-80`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:47-64`, `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:43-48`, `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:31-37`, `51-56`
- **Risk**: There is no automated coverage for this feature and no frontend test script in `next-project/package.json`, so regressions in API wiring would be hard to detect automatically. — Evidence: `next-project/package.json:5-10`; no files matched `next-project/**/*.test.ts`, `next-project/**/*.test.tsx`, `next-project/**/*.spec.ts`, or `next-project/**/*.spec.tsx`

---

## Open Questions

> What this research could not answer. Each question includes what would resolve it.

| Question | Why it matters | How to answer it |
|----------|---------------|-----------------|
| Should the projects list be backed by one endpoint returning summary rows, or by the full `Project` shape? | The list screen only uses a subset of fields, and this changes payload size and caching strategy. | Define the backend read model for the list page and compare it with `ProjectsTable` field usage. |
| Is `slug` the permanent public identifier, or should screens eventually resolve by an internal ID? | All routing and lookup behavior currently depend on `slug`, and changing that affects URLs and fetch paths. | Confirm the canonical project identifier with product/backend owners and data model design. |
| Does the activity tab need a full timeline, comments, and reactions, or should it remain a single latest update? | The UI presents composer and reaction controls, but the current model only has `latestUpdate`. | Decide the target activity model and map it to the current activity screen requirements. |
| Should documentation be served as native markdown, external references, or both? | The current screen supports both models, and the API contract differs significantly between them. | Define the documentation domain model and content sources for projects. |
| Are repository stats fetched live from GitHub or stored as synchronized snapshots? | The screen shows repo metrics and claims live data, which affects polling, caching, and integration design. | Confirm the intended source of truth for repository metadata and sync behavior. |
| What filters, grouping, sorting, and pagination does the projects list need? | The list UI already shows controls for these operations, but no query model exists in code. | Specify supported list interactions and required query parameters. |
| What permissions apply to read and mutate projects, comments, documents, notes, and linked repositories? | The UI exposes multiple mutations, but there is no evidence of auth or role constraints in this feature. | Define the authorization model for the projects domain. |
| What should the frontend do for network failures, partial failures, or unavailable integrations? | The current routes only represent success and 404 paths. | Define error states and response contracts for each projects resource. |

---

---

## Questions Answered
| Question | Answer | Evidence |
|----------|--------|----------|
| What data does the projects list screen consume, and how is it structured? | The list screen consumes an array of `Project` objects with fields for health, priority, lead, target date, documents count, and progress percentage. | `next-project/app/[locale]/projects/page.tsx:56-58`, `next-project/components/projects-table.tsx:68-120`, `next-project/lib/data.ts:52-70` |
| How does the project detail layout resolve which project to show? | The layout reads `params.slug`, looks up the project with `getProjectBySlug`, and returns `notFound()` if the slug is invalid. | `next-project/app/[locale]/projects/[slug]/layout.tsx:13-16`, `next-project/lib/data.ts:510-512` |
| What fields does the project overview tab render? | The overview tab renders `project.name`, `project.summary`, `project.description`, `project.progress`, `project.issuesCount`, and `project.documents.length`, plus metadata fields for status, priority, lead, target date, and integrations. | `next-project/app/[locale]/projects/[slug]/page.tsx:30-77`, `next-project/components/project-properties.tsx:26-80` |
| What does the activity tab show, and what data does it consume? | The activity tab shows a toggle shell for comments vs updates and renders the same `latestUpdate` fields as the overview tab, but it does not load a separate activity collection. | `next-project/app/[locale]/projects/[slug]/activity/page.tsx:26-123`, `next-project/components/latest-update.tsx:13-89` |
| How does the documentation tab decide between rendering markdown vs document references? | The documentation tab first checks `getProjectDocumentationContent(project.slug)` for markdown content. If it exists, it renders the `DocViewer`. If not, it falls back to grouping `project.documents` by `doc.source` and rendering them as external links. | `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:19-35`, `27-98`, `next-project/lib/project-documentation.ts:3-279`, `next-project/lib/data.ts:24-31` |
| What fields does the repositories tab render for each linked repository? | The repositories tab renders `org`, `name`, `description`, `stars`, `openPRs`, `defaultBranch`, and `url` for each linked repository. | `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:18-88`, `next-project/lib/data.ts:33-42` |
| What fields does the architecture tab render for each note? | The architecture tab renders `title`, `summary`, `source`, and `updatedAt` for each architecture note. | `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:20-76`, `next-project/lib/data.ts:44-51` |

---

## Chain of Evidence

> The full dependency/import chain for the primary scenario, from the outermost entry point to the deepest boundary. This is the "flight recorder" of the system — useful for tracing back from a failure.

```text
[External trigger: user request to /pt-BR/projects]
  -> next-project/app/[locale]/projects/page.tsx           (imports local projects data and renders the list shell)
    -> next-project/lib/data.ts                            (defines Project shape and exports the in-memory projects array)
    -> next-project/components/projects-table.tsx          (maps each Project into list columns and links)
      -> next-project/components/status-icons.tsx          (converts enum values to labels/icons)
      -> next-project/components/ui/progress.tsx          (renders progress percentage)
      -> next-project/i18n/routing.ts                     (locale-aware Link generation)
        -> [boundary: `next-intl`, `lucide-react`, `date-fns`, Radix UI primitives]

[External trigger: user request to /pt-BR/projects/:slug]
  -> next-project/app/[locale]/projects/[slug]/layout.tsx  (resolves slug, finds project, builds tabs and breadcrumbs)
    -> next-project/lib/data.ts                            (finds project by slug)
  -> next-project/app/[locale]/projects/[slug]/page.tsx    (renders overview fields)
    -> next-project/components/project-properties.tsx      (status, priority, lead, date, integrations)
      -> next-project/components/status-icons.tsx          (enum label/icon mapping)
    -> next-project/components/latest-update.tsx           (latest update card)
      -> [boundary: `date-fns`, `next-intl`, `lucide-react`]

[External trigger: user request to /pt-BR/projects/:slug/documentation]
  -> next-project/app/[locale]/projects/[slug]/documentation/page.tsx
    -> next-project/lib/project-documentation.ts           (hard-coded markdown by slug)
      -> next-project/components/doc-viewer.tsx            (markdown rendering path)
        -> [boundary: `react-markdown`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings`]
    -> or next-project/lib/data.ts                         (fallback document references path)
      -> next-project/components/status-icons.tsx          (integration grouping labels/icons)
        -> [boundary: external links / browser navigation]
```
```
