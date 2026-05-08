# Plan: Initiative backend API delivery

**Date**: 2026-05-06 22:31  
**Planned by**: Claude (rpi-plan)  
**Research source**: `docs/research/2026-05-06-2210-initiative-backend-api-needs.md`  
**Status**: Ready  
**Suggested branch**: `feat/initiatives-api-delivery`

---

## Goal

> Replace the current initiative experience from a mock-backed, frontend-only read path into a NestJS-backed read/create flow that preserves the existing `/[locale]/initiatives` list and overview/work/documentation detail routes while enforcing that every initiative belongs to a project. Before implementation, every initiative lookup terminates in `next-project/lib/data.ts`, the dataset already contains one initiative with no linked project, and `nest-project` has no initiatives feature at all. After implementation, initiative summaries and detail data will come from versioned HTTP endpoints, persistence will model initiatives as `ManyToOne` to projects, the obsolete `projectsCount` field will be removed from the contract, and a minimal create endpoint will accept only core initiative fields plus a project link.

---

## Design Decision

> Which approach was chosen and why. Reference specific findings from the research document that justify the choice.

**Chosen approach**: Add a feature-scoped `InitiativesModule` in `nest-project` with relation-backed persistence, explicit summary/detail/create DTOs, and seed/read/write flows, then migrate `next-project` initiative loaders to the existing versioned API helper pattern while keeping the current screen structure intact.  
**Reason**: The research shows the initiative UI is already split into list, overview, work, and documentation surfaces, but every one of those surfaces still reads from the in-memory `initiatives` array and the backend has no initiatives module to own the domain (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, Summary; Entry Point & Data Flow; Missing Files). It also shows the current mock contract contradicts the requested invariant because one initiative has `relatedProject: null`, while the appended domain answers resolve the two biggest modeling decisions: one project can own many initiatives and the first create flow should only accept the initiative core fields plus a project link, which makes a persisted `ManyToOne` relation plus a small POST surface the safest path.  
**Alternatives considered**: A read-only rollout that stopped after GET endpoints was considered, but it was set aside because the research identifies invalid mock data and missing project linkage enforcement as the core correctness gap, and the clarified create scope is narrow enough to deliver without unblocking the disabled frontend create UI yet.

---

## Execution Strategy

> Make the dependency graph explicit before listing phases. Show the serial spine, where parallel work begins, and where branches converge again.

**Serial spine**: First establish the initiatives persistence model, DTO boundaries, and project relation in `nest-project`, then deliver stable list/detail GET endpoints and seed data that match the existing initiative screens. Those two phases must happen in order because both frontend migration and the initial POST flow depend on a settled slug, project-link, and summary/detail contract.  
**Parallelization summary**: After the read contract is stable, two branches can run in parallel: Phase 3A migrates the Next.js initiative routes and mappers to the API-backed helper layer, while Phase 3B adds the minimal backend create endpoint and write-path coverage. That is safe because 3A consumes a stable read contract and owns `next-project` initiative files, while 3B stays inside the backend initiatives module and extends only write-side Nest files.  
**Convergence point**: Rejoin on a final cleanup and validation pass that removes leftover mock initiative reads, confirms every rendered initiative has a linked project, and proves the API-backed overview/work/documentation tabs still agree on progress and documentation behavior.

| Wave | Execution mode | Phases in wave | Unblocked by | Why parallel-safe (or why serial) | Merge / convergence check |
|------|----------------|----------------|--------------|-----------------------------------|---------------------------|
| Wave 1 | Sequential | Phase 1 | None | The initiative entity model, DTOs, and project relation are shared prerequisites for every later read/write path | The backend compiles with the new module wired and the schema shape can represent linked initiatives |
| Wave 2 | Sequential | Phase 2 | Phase 1 | GET endpoints and seed data must stabilize the read contract before either the frontend migration or POST flow can safely proceed | `/api/v1/initiatives` and `/api/v1/initiatives/:slug` return the expected schema and reject invalid slugs |
| Wave 3 | Parallel | Phase 3A, Phase 3B | Phase 2 | Phase 3A owns `next-project` initiative loaders/routes/components while Phase 3B owns backend write DTO/service/controller/test files; both consume the same stable read contract | Frontend routes render API data while backend POST creates linked initiatives without changing the read shape |
| Wave 4 | Sequential | Phase 4 | Phase 3A, Phase 3B | This is the convergence pass where mock-data retirement, seed parity, and end-to-end contract checks must be validated together | API-backed initiative routes, seed data, and create/read behavior all agree on project linkage and screen expectations |

---

## Implementation Progress

- [x] Phase 1: Establish the initiatives domain foundation
- [x] Phase 2: Deliver stable read models and GET endpoints
- [x] Phase 3A: Switch initiative frontend reads to the backend API
- [x] Phase 3B: Add the minimal initiative create endpoint
- [x] Phase 4: Converge contracts and retire mock-only initiative reads

### Implementation notes

- Command palette initiative entries now load through `next-project/app/api/internal/initiative-command-items/route.ts` instead of a static import from `next-project/lib/data.ts`. This keeps initiative navigation off the mock dataset without forcing the root layout to fetch initiative summaries during every page render.

---

## Phases

> Each phase must leave the codebase in a working, committable state. No phase may depend on a following phase to restore correctness.

---

### Phase 1: Establish the initiatives domain foundation

**Goal**: Create the backend initiative module, persistence model, and DTO seams that encode the required `ManyToOne` project relationship and remove `projectsCount` from the future contract.  
**Execution mode**: Sequential  
**Wave**: Wave 1  
**Depends on**: None  
**Can run alongside**: None  
**File ownership**: `nest-project/src/app.module.ts`, `nest-project/src/projects/entities/project.entity.ts`, `nest-project/src/initiatives/**/*`, `nest-project/src/migrations/*`  
**Research traceback**: The research found no `nest-project/src/initiatives/` feature at all, identified `ProjectEntity` as lacking any initiative relation, and called out the current `projectsCount` plus nullable `relatedProject` shape as contradictory to the requested invariant (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, Missing Files; Inconsistencies; Constraints & Risks). The appended answers resolve the remaining modeling ambiguity in favor of `ManyToOne` and removing `projectsCount`.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/src/initiatives/initiatives.module.ts` | Create a dedicated initiatives feature module with controller/service/repository wiring following the existing projects-module pattern | The research shows `AppModule` currently wires only `ProjectsModule`, so there is no backend boundary for initiatives |
| `nest-project/src/initiatives/entities/*.entity.ts` | Define the persisted initiative aggregate and its structured child data needed by list/detail/work/documentation reads | The current initiative screens already depend on tasks, documentation references, contributors, and related project data, but the backend cannot represent any of it today |
| `nest-project/src/projects/entities/project.entity.ts` | Add the inverse project-to-initiatives relation for the confirmed `ManyToOne` cardinality | The research explicitly flags the absence of any initiative relation on `ProjectEntity` as a blocker to enforcing the invariant |
| `nest-project/src/initiatives/dto/initiative-summary-response.dto.ts`, `nest-project/src/initiatives/dto/initiative-detail-response.dto.ts` | Define stable read DTOs that preserve the current screen needs while dropping `projectsCount` from the contract | The research shows the frontend list/detail surfaces already use a stable summary/detail split and that `projectsCount` is no longer required |
| `nest-project/src/app.module.ts`, `nest-project/src/initiatives/initiatives.module.spec.ts` | Register the new module and add a compile-level wiring test | The new domain must be wired into the versioned backend cleanly before any endpoint work begins |
| `nest-project/src/migrations/*-create-initiatives-domain.ts` | Add a reversible schema migration for initiatives and their required project linkage | The feature is moving from server-memory mocks to persistence and cannot rely on an implicit schema |

#### Verification

```bash
# All of these must pass before moving to the next wave
cd nest-project && npm run build
cd nest-project && npm run test -- --runInBand
```

---

### Phase 2: Deliver stable read models and GET endpoints

**Goal**: Expose initiative list and detail endpoints that satisfy the existing initiative routes and seed the backend with data that honors the project-link invariant.  
**Execution mode**: Sequential  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: None  
**File ownership**: `nest-project/src/initiatives/initiatives.controller.ts`, `nest-project/src/initiatives/initiatives.service.ts`, `nest-project/src/initiatives/repositories/*.repository.ts`, `nest-project/src/initiatives/seed/*.ts`, `nest-project/test/initiatives-read.e2e-spec.ts`, `nest-project/src/initiatives/initiatives.service.spec.ts`  
**Research traceback**: The research traces every initiative route to `getInitiativeSummaries()` and `getInitiativeDetail()`, both backed by in-memory fixtures, and separately identifies the projects API helper plus versioned Nest routes as the precedent for a real entity-backed flow (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, Entry Point & Data Flow; Call Chain to Bedrock; Patterns & Conventions). It also flags the existing null `relatedProject` fixture as invalid under the desired rule.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/src/initiatives/initiatives.controller.ts` | Implement `GET /api/v1/initiatives` and `GET /api/v1/initiatives/:slug` with explicit DTO serialization and 404 handling | The current initiative screens already depend on list/detail reads, but no backend HTTP surface exists |
| `nest-project/src/initiatives/initiatives.service.ts` | Build summary/detail read models that preserve task-derived progress inputs, documentation data, and linked-project detail without leaking raw entities | The research shows progress is derived from tasks and the documentation tab uses markdown-first / grouped-reference fallback behavior |
| `nest-project/src/initiatives/repositories/*.repository.ts` | Add list, slug lookup, and relation-loading queries for initiatives plus their linked project | The current read path is an array lookup in memory and cannot enforce project linkage or scalable slug queries |
| `nest-project/src/initiatives/seed/initiatives.seed.ts`, `nest-project/src/initiatives/seed/initiatives-seed.service.ts` | Seed the backend with the current initiative dataset while repairing the record that currently lacks a project link | The frontend migration needs realistic parity data, and the current mock dataset already violates the requested invariant |
| `nest-project/test/initiatives-read.e2e-spec.ts`, `nest-project/src/initiatives/initiatives.service.spec.ts` | Add read-path coverage for list/detail/404 behavior and contract shaping | The research found no initiative read tests at all, so the new contract needs a baseline safety net |

#### Verification

```bash
cd nest-project && npm run build
cd nest-project && npm run test
cd nest-project && npm run test:e2e
```

---

### Phase 3A: Switch initiative frontend reads to the backend API

**Goal**: Replace mock-backed initiative route loading with API-backed helpers and mappers while preserving the current list and overview/work/documentation experience.  
**Execution mode**: Parallel  
**Wave**: Wave 3  
**Depends on**: Phase 2 complete  
**Can run alongside**: Phase 3B  
**File ownership**: `next-project/lib/initiatives-api.ts`, `next-project/lib/initiatives-mappers.ts`, `next-project/app/[locale]/initiatives/**/*.tsx`, `next-project/components/initiatives/**/*.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: The research shows every initiative route currently resolves from `next-project/lib/data.ts`, while `next-project/lib/projects-api.ts` already demonstrates the preferred HTTP helper pattern and the current summary contract still carries the obsolete `projectsCount` field (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, Entry Point & Data Flow; Patterns & Conventions; Inconsistencies).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/initiatives-api.ts` | Replace mock-only summary/detail getters with versioned HTTP requests that mirror the existing projects API client behavior | The research identifies the initiative API helper as mock-only and the projects helper as the working precedent |
| `next-project/lib/initiatives-mappers.ts` | Adapt backend DTOs into the existing view model, keep task-derived progress, and remove `projectsCount` from the UI contract | Progress is derived from task states today, and the research confirms `projectsCount` is no longer needed |
| `next-project/app/[locale]/initiatives/page.tsx`, `next-project/app/[locale]/initiatives/[slug]/**/*.tsx` | Update list/detail/work/documentation routes to load from API helpers instead of the in-memory array while preserving slug-based navigation and 404 behavior | Every current route still terminates in local mock data even though the UI shell already exists |
| `next-project/components/initiatives/**/*.tsx` | Align overview/work/documentation rendering with the stricter linked-project contract and backend-backed documentation/task data | The current overview allows a null related project even though the target rule requires every initiative to be linked |
| `next-project/messages/pt-BR.json` | Add or adjust copy for API-backed loading/error/invariant states introduced by the new fetch path | The current strings reflect a synchronous mock-data path and need to support real API behavior |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm build
# Visiting /pt-BR/initiatives and /pt-BR/initiatives/:slug/{work,documentation}
# renders backend-backed data, preserves 404 behavior for invalid slugs,
# and always shows a linked project for valid initiatives.
```

---

### Phase 3B: Add the minimal initiative create endpoint

**Goal**: Provide the first write contract for initiatives so new initiatives can be created with core fields plus an existing project link, without taking on nested tasks or documentation writes yet.  
**Execution mode**: Parallel  
**Wave**: Wave 3  
**Depends on**: Phase 2 complete  
**Can run alongside**: Phase 3A  
**File ownership**: `nest-project/src/initiatives/dto/create-initiative.dto.ts`, `nest-project/src/initiatives/initiatives.controller.ts`, `nest-project/src/initiatives/initiatives.service.ts`, `nest-project/src/initiatives/repositories/*.repository.ts`, `nest-project/src/initiatives/guards/*.ts`, `nest-project/test/initiatives-write.e2e-spec.ts`, `nest-project/src/initiatives/initiatives.service.spec.ts`  
**Research traceback**: The appended domain answers explicitly narrow the first POST scope to core initiative fields plus a project link and confirm `ManyToOne` cardinality, while the projects controller/service/guard stack provides the local precedent for validated writes (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, answered questions appendix; Patterns & Conventions; Key Components).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `nest-project/src/initiatives/dto/create-initiative.dto.ts` | Define the initial POST contract with core initiative fields and required project reference, excluding nested tasks and documentation references | The research answer narrows the first writable scope so the API does not need to accept the full aggregate yet |
| `nest-project/src/initiatives/initiatives.controller.ts`, `nest-project/src/initiatives/initiatives.service.ts` | Add `POST /api/v1/initiatives` with validation, slug/project existence checks, and response serialization | There is currently no initiative write surface, but the requested invariant requires the backend to own creation semantics |
| `nest-project/src/initiatives/repositories/*.repository.ts`, `nest-project/src/initiatives/guards/*.ts` | Persist new initiatives through a transaction-safe repository path and follow the existing guarded-write seam used in projects | The projects feature already establishes the backend write boundary pattern to reuse |
| `nest-project/test/initiatives-write.e2e-spec.ts`, `nest-project/src/initiatives/initiatives.service.spec.ts` | Add write-path coverage for success, validation rejection, missing project, duplicate slug, and invariant enforcement | The research found no initiative write coverage and the first create endpoint introduces the main new business rules |

#### Verification

```bash
cd nest-project && npm run build
cd nest-project && npm run test
cd nest-project && npm run test:e2e
```

---

### Phase 4: Converge contracts and retire mock-only initiative reads

**Goal**: Remove leftover initiative mock-data dependencies and prove the backend read/create contracts match what the initiative screens render.  
**Execution mode**: Sequential  
**Wave**: Wave 4  
**Depends on**: Phase 3A complete, Phase 3B complete  
**Can run alongside**: None  
**File ownership**: `next-project/lib/data.ts`, `next-project/lib/initiatives-api.ts`, `next-project/app/[locale]/initiatives/**/*.tsx`, `next-project/components/initiatives/**/*.tsx`, `nest-project/src/initiatives/seed/*.ts`  
**Research traceback**: The research highlights that the current feature is fully mock-backed, one initiative lacks a project, progress is derived from tasks, and documentation references currently include placeholders, all of which become convergence risks once the frontend and backend branches rejoin (`docs/research/2026-05-06-2210-initiative-backend-api-needs.md`, Summary; Constraints & Risks; Inconsistencies).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/data.ts` | Remove initiative exports and helper paths that are no longer the source of truth once every route reads from the backend | The research shows all initiative reads still terminate in local mock data today |
| `nest-project/src/initiatives/seed/*.ts` | Ensure seeded initiative records exercise the linked-project invariant and the documentation/task shapes required by overview/work/documentation screens | Seed parity is needed so the migrated frontend still renders realistic states without reviving invalid mock assumptions |
| `next-project/app/[locale]/initiatives/**/*.tsx`, `next-project/components/initiatives/**/*.tsx` | Reconcile final rendering assumptions so linked project, task-derived progress, and documentation fallback behavior match the stabilized API contract | This is the point where frontend and backend branches rejoin and inconsistencies become user-visible |

#### Verification

```bash
cd nest-project && npm run test:e2e
cd next-project && pnpm lint
cd next-project && pnpm build
# Creating an initiative through the API stores a linked project,
# the new initiative can be fetched by slug,
# and the list, overview, work, and documentation routes all render from backend data with no mock fallback.
```

---

## Risks & Mitigations

> Source every risk from the research document's Constraints & Risks section. Add any new risks identified during planning. Don't leave this section empty — if the research identified risks, they belong here.

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| The current mock initiative dataset already violates the required invariant because one initiative has no linked project | High | High | Repair the seed/bootstrap dataset in Phase 2 before any frontend migration and add e2e assertions that valid initiatives always include a linked project |
| Workload counts depend on raw email-string equality, so backend identity formatting drift would change UI totals | Med | Med | Preserve normalized email casing in seed/write flows and keep mapper/component logic aligned on one canonical email format during Phase 3A |
| Documentation references currently include placeholder URLs such as `"#"`, so a naive migration could preserve unrealistic documentation behavior | Med | Med | Upgrade seeded documentation records to realistic URLs or explicit empty states during Phase 4 and verify markdown-first / grouped-reference fallback behavior |
| `ProjectEntity` currently has no initiative relation, so the first persistence pass could under-model the invariant | High | High | Make the inverse project relation part of Phase 1 and gate later phases on module/build/test success before any endpoint work |
| `next-project/next.config.mjs` ignores TypeScript build errors, so `pnpm build` alone is not a trustworthy proof of frontend correctness | Med | Med | Treat `pnpm lint` plus route-level manual checks as required gates for the frontend branch and keep mapper/component changes narrowly typed |

---

## Constraints

> Non-negotiable facts the implementation must work within. Source these from the research.

- **No existing initiative write surface**: The current initiative create action is intentionally disabled and there is no backend initiatives module to support it — Evidence: `next-project/app/[locale]/initiatives/page.tsx:24-29`, `nest-project/src/app.module.ts:13-28`
- **Task-derived progress must stay authoritative**: Initiative detail progress is derived from task state rollups rather than trusting a stored numeric field — Evidence: `next-project/lib/initiatives-mappers.ts:84-96`, `next-project/lib/initiatives-mappers.ts:139-145`
- **Versioned Nest API boundary must be reused**: The backend already exposes entity APIs under a global prefix plus URI versioning, and the frontend projects client assumes that contract style — Evidence: `nest-project/src/main.ts:16-20`, `next-project/lib/projects-api.ts:140-169`
- **One project can own many initiatives**: The data model must be `ManyToOne`, not `OneToOne`, per the answered cardinality question in the research appendix — Evidence: `docs/research/2026-05-06-2210-initiative-backend-api-needs.md` (answered questions appendix)
- **The first POST is intentionally narrow**: Initiative creation should accept only core initiative fields plus a project link/template path, with nested tasks and documentation deferred — Evidence: `docs/research/2026-05-06-2210-initiative-backend-api-needs.md` (answered questions appendix)

---

## Open Questions

> Questions that must be answered during or before implementation. If a question blocks a specific phase, say which one.

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| None. The research appendix already resolves cardinality, first-POST scope, and removal of `projectsCount`. | N/A | N/A |

---

## Conventions to Follow

> Patterns the new code must adhere to. Source from the research document's Patterns & Conventions section.

- **Locale-prefixed entity routes**: `next-project/app/[locale]/initiatives/...` keeps initiative UI under the localized App Router tree
- **Shared detail shell with tabs**: `next-project/app/[locale]/initiatives/[slug]/layout.tsx` remains the common detail scaffold for overview, work, and documentation
- **Server-only API helper layer**: `next-project/lib/initiatives-api.ts` should mirror the server-only helper seam already used by `next-project/lib/projects-api.ts`
- **Dedicated mapper layer**: `next-project/lib/initiatives-mappers.ts` should continue to normalize backend DTOs before components render them
- **Backend feature-module pattern**: `nest-project/src/projects/projects.module.ts` is the precedent for controllers, repositories, services, guards, and seed/storage wiring living together per domain
- **Versioned API boundary**: New initiative endpoints must live under the existing Nest prefix/version contract from `nest-project/src/main.ts`

---

## Rollback

> If implementation fails mid-way, how do we restore a working state?

Revert commits from the failed phase onward, rerun the verification commands from the last green phase, and if the failure happened after Phase 3A begins, temporarily point the frontend back at the last known-good initiative read path until the backend contract is stable again.
