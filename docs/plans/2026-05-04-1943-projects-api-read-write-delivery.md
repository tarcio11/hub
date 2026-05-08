# Plan: Projects frontend + API read/write delivery

**Date**: 2026-05-04 19:43  
**Planned by**: Claude (rpi-plan)  
**Research source**: `docs/research/2026-05-04-1921-projects-frontend-api-needs.md`  
**Status**: Ready  
**Suggested branch**: `feat/projects-api-read-write`

---

## Goal

> Replace the current projects experience from a fully local, mock-data feature into a real read/write system backed by `nest-project`, while preserving the existing `/[locale]/projects` UX and slug-based detail routes. Before implementation, every projects screen reads synchronously from `next-project/lib/data.ts` and several visible actions are only presentational. After implementation, the frontend will load project summaries and detail data from explicit backend contracts, reuse a shared detail loader across tabs, expose working write flows for the existing create/comment/update/document/repository/architecture actions, and represent async loading and failure states that do not exist today.

---

## Design Decision

> Which approach was chosen and why. Reference specific findings from the research document that justify the choice.

**Chosen approach**: Build a feature-scoped `ProjectsModule` in `nest-project` with TypeORM-backed persistence, explicit summary/detail response DTOs, and write-side sub-resource commands, then migrate the Next.js projects routes to a shared API access layer that keeps the current UI shape stable.  
**Reason**: The research shows the frontend already implies six concrete read surfaces plus multiple write affordances, all currently derived from one synchronous `Project` shape in `next-project/lib/data.ts`, so the safest path is to formalize that shape behind DTOs instead of letting pages fetch ad hoc data (`docs/research/2026-05-04-1921-projects-frontend-api-needs.md`, Summary; Constraints & Risks). It also shows every detail route repeats slug lookup independently, which argues for a single shared detail loader on the frontend and an aggregate detail read model on the backend (same research doc, Constraints & Risks).  
**Alternatives considered**: A read-only-first rollout was considered, but it was set aside because the requested scope explicitly includes mutations and the research already identifies several visible action surfaces that would remain misleading if the plan stopped at GET endpoints.

---

## Phases

> Each phase must leave the codebase in a working, committable state. No phase may depend on a following phase to restore correctness.

---

### [x] Phase 1: Establish the projects backend foundation

**Goal**: Turn `nest-project` from starter scaffolding into a configurable, testable backend that can own the projects domain without changing frontend behavior yet.  
**Depends on**: None  
**Research traceback**: The research summary found no API calls, route handlers, or documented contracts for the projects feature, even though the UI already depends on six read surfaces and multiple implied mutations. The same document also highlights that backend planning must currently infer the contract from UI code because no projects contract exists under `docs/`.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/package.json` | Add the Nest backend dependencies required for configuration, DTO validation/serialization, TypeORM, PostgreSQL, and migrations | The research found no existing API layer or persistence for projects, so the backend needs first-class infrastructure before any contract can exist |
| `nest-project/src/main.ts` | Add global `ValidationPipe`, serialization support, and API version/prefix bootstrap behavior | The plan needs explicit request/response contracts because the research found no existing contracts and multiple future write paths |
| `nest-project/src/app.module.ts` | Replace starter-only wiring with `ConfigModule`, `TypeOrmModule.forRootAsync(...)`, and `ProjectsModule` imports | The research shows the projects UI already behaves like a domain feature rather than a one-off page |
| `nest-project/src/projects/projects.module.ts` | Create a dedicated feature module for projects instead of expanding the starter `AppModule` | The projects area spans list, detail, activity, documentation, repositories, and architecture, so a feature module boundary matches the research surface map |
| `nest-project/src/projects/entities/*.entity.ts` | Define the initial projects domain entities for project summary/detail data plus write-side child resources such as activity entries, comments, documents, repositories, architecture notes, and milestones | The research traces each of those surfaces to concrete UI consumers, so the backend schema must represent them explicitly instead of keeping them implicit in mock data |
| `nest-project/src/projects/repositories/*.repository.ts` | Encapsulate read/write query logic behind repository classes | The read and write scope already spans multiple related resources and should not be scattered across controllers/services |
| `nest-project/src/migrations/*-create-projects-domain.ts` | Create the first reversible schema migration for the projects aggregate and child tables | The feature is moving from mock state to persistence and must not rely on runtime schema sync |
| `nest-project/src/projects/projects.module.spec.ts` | Add a module compilation test for the new feature module | The backend feature will use configured imports and DI wiring that TypeScript alone will not validate |

#### Verification

```bash
# All of these must pass before moving to Phase 2
cd nest-project && npm run build
cd nest-project && npm run test -- --runInBand
```

---

### [x] Phase 2: Deliver stable read models and GET endpoints

**Goal**: Expose backend contracts that satisfy the current list and detail screens while preserving slug-based routing and the dual documentation model.  
**Depends on**: Phase 1 complete  
**Research traceback**: The research identifies the exact fields used by the list, overview, activity, documentation, repositories, and architecture screens, and it also flags the dual documentation model plus repeated slug lookups as core constraints.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/src/projects/dto/project-summary-response.dto.ts` | Define a list DTO containing only the fields consumed by `ProjectsTable` | The research explicitly notes the list view uses only a subset of the full `Project` shape |
| `nest-project/src/projects/dto/project-detail-response.dto.ts` | Define an aggregate detail DTO covering overview, latest activity snapshot, documents, repositories, and architecture notes | The research shows all detail tabs are currently backed by the same local project record and repeat lookup by slug |
| `nest-project/src/projects/dto/projects-list-query.dto.ts` | Define validated query parameters for the baseline list request, leaving advanced toolbar behavior extensible | The research identifies open questions around filters, grouping, sorting, and pagination |
| `nest-project/src/projects/projects.controller.ts` | Implement `GET /api/v1/projects` and `GET /api/v1/projects/:slug` with explicit DTO serialization and 404 behavior | The research shows the UI contract is already implied by the current screens but no endpoint exists |
| `nest-project/src/projects/projects.service.ts` | Build summary/detail read models from repositories without leaking entity shapes directly to controllers | The research highlights that the frontend contract is broader than a single table and needs stable API shapes |
| `nest-project/src/projects/repositories/projects.repository.ts` | Add slug lookup plus relation-loading queries that avoid repeated ad hoc fetch logic | The research calls out repeated per-route slug lookup as a current constraint |
| `nest-project/src/projects/seed/projects.seed.ts` or `nest-project/src/migrations/*-seed-projects.ts` | Seed the backend with the current projects fixture set so frontend migration can happen against realistic data | The current frontend behavior is entirely backed by mock data, so a like-for-like bootstrap dataset is needed |
| `nest-project/test/projects-read.e2e-spec.ts` | Add E2E coverage for list, detail, invalid slug, and validation behavior | The research found no automated coverage for this feature and no existing API contract tests |

**Implementation note**: this phase uses `nest-project/src/projects/seed/projects.seed.ts` plus a bootstrap seed service for non-production environments instead of a dedicated seed migration, so read-contract data is available automatically in development and test application startups when the projects tables are empty.

#### Verification

```bash
cd nest-project && npm run build
cd nest-project && npm run test
cd nest-project && npm run test:e2e
```

---

### [x] Phase 3: Switch the frontend reads to API-backed shared loaders

**Goal**: Replace direct mock-data consumption with a shared API access layer, eliminate repeated slug lookups across tabs, and add the async loading/error states the routes currently lack.  
**Depends on**: Phase 2 complete  
**Research traceback**: The research shows all projects screens read directly from `next-project/lib/data.ts`, every detail route performs its own slug lookup, loading/error route files are missing, and the documentation list path has no empty-state branch when no documents exist.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/projects-api.ts` | Create the frontend API client/fetch helpers for summary and detail reads | The research found no API client or route handlers anywhere in the repo |
| `next-project/lib/projects-mappers.ts` | Map backend DTOs to the existing UI-oriented shape where needed so components can migrate incrementally | The research shows many components already consume a broad synchronous shape from `lib/data.ts` |
| `next-project/app/[locale]/projects/page.tsx` | Replace direct `projects` import with API-backed summary loading | The list page currently imports `projects` directly from local mock data |
| `next-project/app/[locale]/projects/[slug]/layout.tsx` | Load the project detail aggregate once and share it across tabs/breadcrumbs instead of repeating slug lookups | The research flags repeated slug lookup on every detail route as a current constraint |
| `next-project/app/[locale]/projects/[slug]/page.tsx` | Consume backend detail data for overview/progress/milestone context | The overview tab is part of the implied read contract today |
| `next-project/app/[locale]/projects/[slug]/activity/page.tsx` | Consume backend activity snapshot/thread data instead of only local `latestUpdate` | The activity tab currently renders a richer UI than its data model actually supports |
| `next-project/app/[locale]/projects/[slug]/documentation/page.tsx` | Switch to the explicit documentation contract, keep markdown-vs-reference rendering, and add an empty-state branch when no documentation exists | The research highlights the current undocumented dual model and missing empty-state behavior |
| `next-project/app/[locale]/projects/[slug]/repositories/page.tsx` | Replace local repo cards with backend data and remove the unsupported “pulled live” claim if snapshots are used initially | The research points out the screen text currently overclaims live GitHub behavior |
| `next-project/app/[locale]/projects/[slug]/architecture/page.tsx` | Replace local note rendering with backend data and preserve existing empty-state primitives | The research maps the architecture tab to local mock records only |
| `next-project/app/[locale]/projects/loading.tsx`, `next-project/app/[locale]/projects/[slug]/loading.tsx`, `next-project/app/[locale]/projects/[slug]/error.tsx` | Add route-level loading and error boundaries for the newly async pages | The research explicitly lists these files as missing and necessary for async data fetching |
| `next-project/messages/pt-BR.json` | Add loading, error, retry, empty-state, and mutation-entry copy required by the new async flows | The projects UI text inventory currently only reflects success-state local rendering |

**Implementation note**: while closing this phase, four pre-existing shared-UI lint blockers outside the projects surface (`components/ui/carousel.tsx`, `components/ui/sidebar.tsx`, `components/ui/use-mobile.tsx`, `hooks/use-mobile.ts`) were corrected so the exact `pnpm lint` gate could pass without leaving repository-wide errors unrelated to the projects files in place.

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm build
# Visiting /pt-BR/projects and /pt-BR/projects/auth-service/{activity,documentation,repositories,architecture}
# renders backend-backed data, shows loading UI during fetch, preserves 404 behavior for invalid slugs,
# and shows an explicit empty/error state instead of a blank shell when data is unavailable.
```

---

### [x] Phase 4: Implement write-side backend commands for visible project actions

**Goal**: Add validated, transactional mutation endpoints for the write surfaces already exposed by the UI: project creation, milestone/update/comment activity, reactions, document linking/upload metadata, repository linking, and architecture notes.  
**Depends on**: Phase 3 complete  
**Research traceback**: The research identifies multiple visible actions with no backing contract or handler, and it separately notes that the activity UI already implies comments and reactions even though the current data model only exposes `latestUpdate`.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/src/projects/dto/create-project.dto.ts` and related command DTOs | Define validated request DTOs for project creation and each visible write operation | The UI already exposes these actions, but the research found no request contract at all |
| `nest-project/src/projects/projects.controller.ts` | Add `POST`/`PATCH` routes for project creation and project-scoped sub-resource mutations | The research shows the action affordances already exist in list/detail/activity/documentation/repositories/architecture surfaces |
| `nest-project/src/projects/projects.service.ts` and `nest-project/src/projects/repositories/*.repository.ts` | Implement transactional write flows, slug uniqueness, relation creation, and write-side lookups | Multiple writes touch more than one record and the current model has no persistence boundary |
| `nest-project/src/projects/storage/*` | Introduce a storage abstraction for document uploads so binary upload handling is decoupled from the controller layer | The documentation UI already shows an upload action, but the current implementation has no storage contract |
| `nest-project/src/projects/guards/*` or equivalent authorization boundary | Add the first write-access guard/policy seam so mutation routes are not left entirely unprotected | The research could not determine the permissions model, but it explicitly flags permissions as a required design input |
| `nest-project/test/projects-write.e2e-spec.ts` | Add E2E tests for successful writes, validation rejection, duplicate/conflict behavior, and 404 handling | The research highlights the total lack of automation and the broadening scope from read-only to writes |
| `nest-project/src/projects/projects.service.spec.ts` or targeted service tests | Add unit tests for branching write logic and integration coverage for DB-backed write contracts | The write path introduces business rules that mocked controller tests would not prove |

**Implementation note**: the write-side auth seam is in place via `ProjectsWriteAccessGuard`, but it remains intentionally permissive for now by resolving a write actor from headers or development defaults until the product-level authorization matrix is finalized. Document uploads use a local filesystem storage adapter behind `PROJECTS_DOCUMENT_STORAGE`, so the transport/storage contract can be swapped later without rewriting controller logic.

#### Verification

```bash
cd nest-project && npm run build
cd nest-project && npm run test
cd nest-project && npm run test:e2e
```

---

### [x] Phase 5: Wire the frontend mutation flows and clean up unsupported affordances

**Goal**: Turn the existing buttons into working flows with success/error feedback, then explicitly disable or relabel any action whose backing external contract is still unresolved.  
**Depends on**: Phase 4 complete  
**Research traceback**: The research traces write affordances to the list page, overview, activity, documentation, repositories, architecture, and shared components, and it also notes several UX inconsistencies where the UI claims behavior the code does not actually implement.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/projects/page.tsx` | Wire the “new project” action to a real create flow instead of a decorative button | The list page already exposes project creation affordance |
| `next-project/app/[locale]/projects/[slug]/page.tsx` | Connect the milestone action to a real mutation flow or relabel it if milestones are captured differently in the backend contract | The overview tab already exposes a milestone action with no backing behavior |
| `next-project/app/[locale]/projects/[slug]/activity/page.tsx` and `next-project/components/latest-update.tsx` | Submit updates/comments/reactions against the new write endpoints and refresh the activity thread/snapshot | The research shows comment/update/reaction UI exists today without a real activity model |
| `next-project/components/project-properties.tsx` | Turn “add document” into a real entry point for document link/upload flows | The shared properties block already exposes document creation affordance |
| `next-project/app/[locale]/projects/[slug]/documentation/page.tsx` | Wire add-link/upload actions and remove or disable search behavior until the query/search contract exists | The documentation screen already shows search/upload/add-link controls, but only read-only local rendering exists today |
| `next-project/app/[locale]/projects/[slug]/repositories/page.tsx` | Wire repository linking and align the copy with the actual source of truth (snapshot vs live sync) | The research flags the current “pulled live” text as inaccurate |
| `next-project/app/[locale]/projects/[slug]/architecture/page.tsx` | Wire architecture note creation and keep the existing empty-state primitive intact | The architecture tab exposes note creation but has no backend |
| `next-project/components/projects/**/*` (new client forms/dialogs/actions) | Add focused client components for create/link/upload/comment interactions instead of overloading the server route files | Several route files currently only render static controls and will need interactive mutation surfaces |
| `next-project/messages/pt-BR.json` | Add validation, success, failure, and disabled-state copy for all newly interactive flows | The localized message inventory currently reflects static controls rather than active forms |

**Implementation note**: mutation success feedback is now surfaced through Sonner toasts mounted in the locale layout, and a fresh browser validation run against a disposable Next.js/Nest runtime pair confirmed project creation, milestone creation, activity update/comment/reaction flows, documentation link/upload flows, repository linking, architecture note creation, and the remaining disabled/relabelled affordances (for example, documentation search and project toolbar filters).

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm build
# The projects UI can create a project, post an update/comment, add a reaction, add a document link/upload,
# link a repository, and add an architecture note; invalid payloads surface localized errors; and any still-blocked
# controls are visibly disabled or relabeled instead of pretending to work.
```

---

## Risks & Mitigations

> Source every risk from the research document's Constraints & Risks section. Add any new risks identified during planning. Don't leave this section empty — if the research identified risks, they belong here.

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| The current frontend contract is a single broad synchronous `Project` shape used across list, overview, activity, documentation, repositories, and architecture | High | High | Introduce explicit summary/detail DTOs plus a thin frontend mapping layer so backend schema changes do not leak directly into UI components |
| Every detail route currently repeats slug lookup, which would amplify latency and error handling if migrated naïvely to real API calls | High | Med | Fetch the detail aggregate once in the detail layout/shared loader and fan out tab slices from that response |
| The activity UI already implies comments and reactions, but the current model only stores one `latestUpdate` record | High | High | Introduce a write-side activity model explicitly in the schema and wire the UI only after the backend thread contract exists |
| Documentation currently has two content models with no documented API contract | High | High | Use a discriminated response model (`markdown` vs `reference`) and preserve both render paths explicitly in the frontend adapter |
| Multiple visible actions already exist with no contract or handler, so the real implementation scope is broader than read-only endpoints | High | High | Sequence backend read models before write commands, then wire each visible action only after its endpoint and validation path exist |
| There is no automated frontend coverage and no frontend test script, so API-wiring regressions are easy to miss | High | Med | Rely on backend unit/E2E coverage for contracts, add explicit frontend route loading/error states, and validate the key route matrix manually during rollout |
| `nest-project` is still close to starter-template maturity and currently lacks feature modules, config wiring, and persistence setup | High | High | Reserve Phase 1 exclusively for backend foundation work before any domain endpoint is attempted |
| Permissions for read vs write behavior are still undefined | Med | High | Introduce a dedicated authorization seam for writes, keep the policy matrix explicit in implementation notes, and do not leave mutation routes anonymously writable by default |
| Repository cards currently claim live GitHub data, but the source-of-truth/sync model is not defined | Med | Med | Start with synchronized snapshots in the persistence model, align the UI copy to that reality, and add live sync later only if the product decision requires it |
| Binary document upload needs a storage contract that does not exist in the current research | Med | High | Put uploads behind a storage interface and treat upload transport/retention rules as an explicit blocking decision for that sub-scope |

---

## Constraints

> Non-negotiable facts the implementation must work within. Source these from the research.

- **Current UI contract is already broad and concrete**: The backend must satisfy the fields already rendered by the list, overview, activity, documentation, repositories, and architecture tabs — Evidence: `next-project/lib/data.ts:52-70`, `next-project/components/projects-table.tsx:68-120`, `next-project/app/[locale]/projects/[slug]/page.tsx:30-77`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:27-98`, `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:51-88`, `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:59-75`
- **Slug is the current route key everywhere**: The detail experience currently resolves by slug and returns 404 on lookup failure — Evidence: `next-project/app/[locale]/projects/[slug]/layout.tsx:13-16`, `next-project/lib/data.ts:510-512`
- **Detail routes currently repeat data lookup independently**: A real API-backed implementation must avoid duplicating those reads blindly — Evidence: `next-project/app/[locale]/projects/[slug]/layout.tsx:13-16`, `next-project/app/[locale]/projects/[slug]/page.tsx:14-16`, `next-project/app/[locale]/projects/[slug]/activity/page.tsx:19-21`, `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:15-17`, `next-project/app/[locale]/projects/[slug]/repositories/page.tsx:12-14`, `next-project/app/[locale]/projects/[slug]/architecture/page.tsx:13-15`
- **Activity UI and data are currently misaligned**: The screen implies a richer activity model than the data actually provides today — Evidence: `next-project/lib/data.ts:16-22`, `next-project/app/[locale]/projects/[slug]/activity/page.tsx:26-123`, `next-project/components/latest-update.tsx:74-88`
- **Documentation must support both markdown and external references**: The current screen can render either first-party markdown or grouped integration links — Evidence: `next-project/app/[locale]/projects/[slug]/documentation/page.tsx:19-35`, `next-project/lib/project-documentation.ts:3-279`, `next-project/lib/data.ts:24-31`
- **New planning constraint — backend foundation is minimal**: `nest-project` currently contains only starter `AppModule`/`AppController` wiring, so feature delivery must begin with infrastructure rather than domain endpoints — Evidence: `nest-project/src/app.module.ts:1-10`, `nest-project/src/main.ts:1-8`

---

## Open Questions

> Questions that must be answered during or before implementation. If a question blocks a specific phase, say which one.

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| What is the production authorization model for project reads and writes (anonymous read, authenticated write, per-project roles, etc.)? | Phase 4 and Phase 5 hardening | Define the permission matrix with product/backend owners before finalizing guards and error responses |
| What storage target, upload limits, and retention policy apply to binary project documents? | The upload portion of Phase 4 and Phase 5 | Choose the storage adapter and operational limits, then implement the upload command around that contract |
| Are repository metrics sourced as synchronized snapshots or truly live GitHub lookups? | The “live” repository experience in Phase 4 and Phase 5 | Decide the source of truth and, if snapshots win, define sync cadence and refresh ownership |
| What filters, grouping, sorting, and pagination should the projects list toolbar actually support? | Full activation of the list toolbar after Phase 3 | Turn the current presentational controls into a concrete query contract and then extend `projects-list-query.dto.ts` plus the frontend toolbar |
| Should project documentation authoring include in-app markdown editing, or only link/upload flows at first? | Any markdown-write expansion beyond baseline document mutations | Confirm whether markdown remains external/seeded or becomes a first-class editable resource in the projects domain |

---

---

# Questions & Answers
| Question | Answer |
|----------|--------|
| What is the production authorization model for project reads and writes (anonymous read, authenticated write, per-project roles, etc.)? | The research did not uncover a defined permissions model, but the implementation will assume an authenticated write model with a future path to more granular per-project roles. The backend will introduce guards on all mutation routes and keep them open during initial development until the product decision is made, at which point the guards will be fully implemented and tested before any mutation route is left unprotected. Read routes will remain open by default but will be designed to accommodate future restrictions if needed. |

<!-- Na resposta dessa segunda pergunta a gente tem que ser explicito em dizer que as documentacoes dos projetos na aba de documentacao vao ser em markdown, mas o processo de escrita/edição desse markdown ainda é uma questão em aberto, e que a implementação inicial vai assumir que o markdown é um recurso externo que é linkado ou uploadado, sem edição in-app, mas que isso pode mudar dependendo da decisão do produto. -->
| What storage target, upload limits, and retention policy apply to binary project documents? | The research did not identify any existing contract or implementation for document uploads, so the backend will introduce a storage abstraction and the implementation will assume a simple file storage target with reasonable size limits (e.g., 10MB per document) and a standard retention policy (e.g., documents are retained as long as the project exists). The upload command will be designed around this assumed contract, but the storage adapter will be decoupled enough that if the product decision later requires a different target or limits, the implementation can be adjusted without affecting the controller logic. |

| Are repository metrics sourced as synchronized snapshots or truly live GitHub lookups? | The research found that the current UI claims to show live GitHub data but no actual live integration exists, so the implementation will assume a synchronized snapshot model where repository data is periodically fetched from GitHub and stored in the backend. The UI copy will be adjusted to reflect this reality (e.g., “Last synced on [date]” instead of “Pulled live from GitHub”), and if the product later decides that truly live data is required, the backend can be extended with a real-time integration without affecting the existing snapshot-based contract. |

| What filters, grouping, sorting, and pagination should the projects list toolbar actually support? | The research identified the presence of toolbar controls for filtering, grouping, sorting, and pagination but found no existing contract or implementation for these behaviors. The implementation will start with a basic query contract that supports simple text search and sorting by name or date, and the frontend will wire the existing controls to this basic contract. As product decisions are made about additional filters, grouping options, or pagination requirements, the backend DTOs and frontend toolbar will be iteratively extended to support those features. |

| Should project documentation authoring include in-app markdown editing, or only link/upload flows at first? | The research shows that the documentation screen can render both first-party markdown and external reference links, but it does not clarify whether markdown content is authored/edited in-app or only linked/uploaded as a file. The implementation will assume the latter for now, treating markdown documents as an external resource that can be linked or uploaded but not edited directly within the app. This means the initial write contract will focus on creating document entries with a title and either a markdown file upload or a URL link, without any in-app markdown editing capabilities. If the product later decides that in-app editing is required, the backend can be extended with additional endpoints for updating markdown content and the frontend can introduce an editor interface without affecting the existing link/upload flows. |
---

## Conventions to Follow

> Patterns the new code must adhere to. Source from the research document's Patterns & Conventions section.

- **Locale-prefixed App Router routes**: Keep the frontend under `app/[locale]/projects/...` rather than introducing unprefixed route variants
- **Server/client translation split**: Use `getTranslations()` in server routes/layouts and `useTranslations()` in client components, matching the existing projects screens and shared components
- **Enum-to-icon/label helpers**: Continue to centralize UI status/integration display logic through `next-project/components/status-icons.tsx`
- **Dense header + action controls**: Preserve the current `PageHeader` plus compact action-button pattern on the projects list and detail shells
- **Empty-state primitives**: Reuse `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, and `EmptyDescription` instead of inventing new empty-state patterns
- **Markdown viewer for rich docs**: Keep `DocViewer` as the markdown rendering path when documentation content is first-party markdown
- **Planning-derived backend convention**: Organize `nest-project` by feature module (`projects/` with DTOs, entities, repositories, controllers, services) instead of adding new global technical-layer folders
- **Planning-derived API convention**: Use validated request DTOs and explicit response DTO serialization rather than returning entities directly from controllers

---

## Rollback

> If implementation fails mid-way, how do we restore a working state?

Revert commits from the failing phase onward, revert any schema migration introduced by the failed backend phase, reseed the last known-good projects dataset if needed, and rerun the verification steps from the previous completed phase to confirm the repository is back in a clean state. If a frontend integration phase must be rolled back while backend endpoints remain in progress, switch the projects pages back to the existing `next-project/lib/data.ts` source until the API contract is stable again.
