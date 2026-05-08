# Plan: Initiative screens

**Date**: 2026-05-06 21:10  
**Planned by**: Claude (rpi-plan)  
**Research source**: `docs/research/2026-05-06-2035-initiative-screens.md`  
**Status**: Ready  
**Suggested branch**: `feat/initiative-screens`

---

## Goal

> Change the initiative area from a single mock-backed list with broken detail entry points into a tabbed initiative experience with stable summary/detail contracts and dedicated overview, work, and documentation screens. After implementation, initiatives should expose owners, contributors, deadlines, task-derived progress, and an optional related project through locale-prefixed routes that match the app's existing design system and project-detail precedents.

---

## Design Decision

> Which approach was chosen and why. Reference specific findings from the research document that justify the choice.

**Chosen approach**: Read-first tabbed initiative detail routes backed by a dedicated `initiatives-api` + mapper layer over enriched mock data, with one accountable owner, a contributors list, task-derived progress, markdown-first documentation with link fallback, and one optional related project for the first release.  
**Reason**: The research shows the current initiative feature is list-only, mock-backed, and missing tasks, documentation, contributors, and related-project fields in `next-project/lib/data.ts:72-83`, while the project area already provides the strongest reusable precedent for API/view-model separation, shared tabbed layouts, documentation rendering, and dense list/detail chrome (`docs/research/2026-05-06-2035-initiative-screens.md:10-12`, `:21-29`, `:74-90`, `:167-176`). It also shows navigation already expects `/initiatives/[slug]`, so leaving initiatives as a list-only surface would preserve a broken path (`:57-58`, `:181-183`, `:196-199`).  
**Alternatives considered**: A single long initiative page and an interaction-heavy first release were set aside because the product direction selected tabbed subroutes, the project shell already establishes that route pattern, and the research flags that the current mutation pattern is coarse and there is no initiative API/action layer yet (`docs/research/2026-05-06-2035-initiative-screens.md:195-199`).

---

## Execution Strategy

> Make the dependency graph explicit before listing phases. Show the serial spine, where parallel work begins, and where branches converge again.

**Serial spine**: First stabilize the initiative summary/detail contract, mapper layer, translations, and shared detail shell so every downstream screen reads the same owner/contributor/task/document/related-project shape and the same tab structure.  
**Parallelization summary**: After the shared contract and shell are stable, four branches can proceed independently: overview metadata, work/progress, documentation, and list modernization. That is safe because each branch consumes the same stable initiative view model from Phase 1 while owning mostly separate route/component files.  
**Convergence point**: Rejoin on end-to-end initiative navigation and consistency checks so the list, detail tabs, progress roll-up, documentation modes, and empty states all agree on the same initiative data.

| Wave | Execution mode | Phases in wave | Unblocked by | Why parallel-safe (or why serial) | Merge / convergence check |
|------|----------------|----------------|--------------|-----------------------------------|---------------------------|
| Wave 1 | Sequential | Phase 1 | None | Contract, translations, and tab shell are unstable shared dependencies for every initiative screen | `/pt-BR/initiatives/[slug]` resolves, unknown slugs 404, and tab labels load from i18n |
| Wave 2 | Parallel | Phase 2A, Phase 2B, Phase 2C, Phase 2D | Phase 1 | Stable mapper + route shell exist; each branch owns separate initiative route files/components and does not need another in-flight branch to finish first | Manual navigation confirms each tab renders the same initiative coherently and the list opens the new detail experience |
| Wave 3 | Sequential | Phase 3 | Phase 2A, Phase 2B, Phase 2C, Phase 2D | This is the convergence pass where the branch outputs are reconciled and validated together | List, overview, work, and documentation all show matching progress/people/deadline context and no dead-end initiative affordances remain |

**Implementation note**: Wave 2 was executed serially during implementation because every branch also edited `next-project/messages/pt-BR.json`, which made the nominally parallel wave overlap on a shared file despite the route/component ownership being otherwise separate.

---

## Phases

> Each phase must leave the codebase in a working, committable state. No phase may depend on a following phase to restore correctness.

---

### [x] Phase 1: Stabilize the initiative contract and detail shell

**Goal**: Create the shared initiative data/view-model contract and the tabbed detail scaffold that every later screen depends on.  
**Execution mode**: Sequential  
**Wave**: Wave 1  
**Depends on**: None  
**Can run alongside**: None  
**File ownership**: `next-project/lib/data.ts`, `next-project/lib/initiatives-api.ts`, `next-project/lib/initiatives-mappers.ts`, `next-project/app/[locale]/initiatives/[slug]/layout.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: The research found the current `Initiative` model lacks tasks, documentation, contributors, and related-project fields; there is no initiative API, mapper, or detail shell; and the app already uses tabbed detail routes plus API/mapping layers for projects (`docs/research/2026-05-06-2035-initiative-screens.md:10-12`, `:57-63`, `:74-90`, `:192-199`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/data.ts` | Expand initiative fixture data into a stable summary/detail-friendly shape with structured owner, contributors, tasks, deadlines, documentation, and optional related-project fields | The current shape only exposes `owner`, `progress`, `projectsCount`, and `blockers`, which is insufficient for the requested screens |
| `next-project/lib/initiatives-api.ts` | Add initiative summary/detail getters that mirror the project API helper seams while still reading mock data for now | Research identified the absence of any initiative API client layer and highlighted the project API layer as the precedent |
| `next-project/lib/initiatives-mappers.ts` | Normalize summaries/details into UI-ready view models, including task-derived progress and role labels | Research showed projects already isolate view-model formatting in mappers and flagged direct numeric progress plus ambiguous people roles as risks |
| `next-project/app/[locale]/initiatives/[slug]/layout.tsx` | Create the shared initiative header + tab shell using the project detail layout pattern, with tabs for overview, work, and documentation | Research identified the missing detail route/layout and confirmed tabbed subroutes as the mature entity-detail precedent |
| `next-project/messages/pt-BR.json` | Add initiative-detail namespaces and tab labels needed by the shared shell and downstream routes | Research notes that initiative/project UI already relies on namespaced translations and locale-prefixed routes |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# visiting /pt-BR/initiatives/q4-platform-readiness shows the initiative header and tabs
# visiting /pt-BR/initiatives/does-not-exist returns the app's not-found state
```

**Implementation note**: Added a minimal `next-project/app/[locale]/initiatives/[slug]/page.tsx` placeholder during Phase 1 because the shared layout alone cannot make `/initiatives/[slug]` resolve, and this phase's verification requires the route shell to load before Phase 2A expands that default route into the full overview screen.

---

### [x] Phase 2A: Build the initiative overview route

**Goal**: Deliver the overview screen that surfaces summary, owner, contributors, deadlines, and the optional related project.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2B, Phase 2C, Phase 2D  
**File ownership**: `next-project/app/[locale]/initiatives/[slug]/page.tsx`, `next-project/components/initiatives/initiative-overview.tsx`, `next-project/components/initiatives/initiative-properties.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: The requested initiative screen needs owners, contributors, deadlines, and related-project context, while the project overview and metadata-chip surfaces are the strongest available precedent (`docs/research/2026-05-06-2035-initiative-screens.md:6`, `:84-90`, `:168-173`, `:209-213`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/initiatives/[slug]/page.tsx` | Add the default overview route that reads the mapped initiative detail and renders the overview composition | There is no existing initiative detail screen even though navigation already points to initiative slugs |
| `next-project/components/initiatives/initiative-overview.tsx` | Render the title block, summary, and related-project card/empty state | The overview needs a dedicated composition instead of reusing the list grid |
| `next-project/components/initiatives/initiative-properties.tsx` | Create initiative-specific chips/cards for owner, contributors, deadlines, blockers, and other metadata | Research shows metadata chips are the established presentation pattern for entity properties |
| `next-project/messages/pt-BR.json` | Add overview-specific copy and empty-state labels | The app uses namespaced translations per surface |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# visiting /pt-BR/initiatives/q4-platform-readiness shows owner, contributors, deadline, and related-project context
```

---

### [x] Phase 2B: Build the work route for tasks and progress

**Goal**: Deliver the initiative work screen where task state, assignees, deadlines, and progress roll-up are shown from the same mapped contract.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2A, Phase 2C, Phase 2D  
**File ownership**: `next-project/app/[locale]/initiatives/[slug]/work/page.tsx`, `next-project/components/initiatives/initiative-work-board.tsx`, `next-project/components/initiatives/initiative-task-list.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: Research explicitly called out the mismatch between standalone numeric progress and the requested task-driven progress view, and pointed to the project activity/progress surfaces as the closest pattern for a dedicated execution screen (`docs/research/2026-05-06-2035-initiative-screens.md:6`, `:86-90`, `:172-173`, `:192-199`, `:209-213`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/initiatives/[slug]/work/page.tsx` | Add a dedicated work route that renders progress + task execution details from the initiative view model | The chosen tabbed IA separates work execution from overview and documentation |
| `next-project/components/initiatives/initiative-work-board.tsx` | Render the roll-up progress card, status summary, and owner/contributor workload context | Research shows progress is consistently presented with a bar plus numeric label |
| `next-project/components/initiatives/initiative-task-list.tsx` | Render task rows/cards with status, assignee/contributors, due date, and blockers metadata | The initiative contract currently lacks task surfaces, so this needs dedicated UI ownership |
| `next-project/messages/pt-BR.json` | Add work/task labels, statuses, and empty-state copy | Namespaced translations are already the pattern in use |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# visiting /pt-BR/initiatives/q4-platform-readiness/work shows tasks, assignees, deadlines, and a progress percentage that matches task completion
```

---

### [x] Phase 2C: Build the documentation route

**Goal**: Deliver initiative documentation with the same markdown-first / grouped-link fallback behavior already proven in project screens.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2A, Phase 2B, Phase 2D  
**File ownership**: `next-project/app/[locale]/initiatives/[slug]/documentation/page.tsx`, `next-project/components/initiatives/initiative-documentation-panel.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: The research highlights the project documentation route and `DocViewer` as the current documentation-heavy precedent and explicitly leaves initiative documentation mode as a planning choice (`docs/research/2026-05-06-2035-initiative-screens.md:88-90`, `:136-140`, `:174-175`, `:212-213`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/initiatives/[slug]/documentation/page.tsx` | Add the initiative documentation route that chooses between markdown content, grouped references, and an empty state | Initiative documentation does not exist today, but the project route already demonstrates both content modes |
| `next-project/components/initiatives/initiative-documentation-panel.tsx` | Encapsulate the initiative-specific documentation layout and reuse `DocViewer` where markdown exists | Keeps documentation behavior aligned with the project precedent while isolating initiative presentation details |
| `next-project/messages/pt-BR.json` | Add documentation titles, subtitles, and empty-state copy | Documentation screens already rely on localized labels and empty states |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# visiting /pt-BR/initiatives/q4-platform-readiness/documentation shows markdown content when present
# an initiative without markdown falls back to grouped links or the empty documentation state
```

---

### [x] Phase 2D: Modernize the initiative list and entry points

**Goal**: Align the initiative list with the new summary contract and make the detail experience discoverable without leaving dead controls behind.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2A, Phase 2B, Phase 2C  
**File ownership**: `next-project/app/[locale]/initiatives/page.tsx`, `next-project/components/initiatives/initiatives-table.tsx`, `next-project/messages/pt-BR.json`  
**Research traceback**: The current initiative list renders raw mock data directly, lacks detail links, and exposes a dead "Nova iniciativa" button, while the project list already uses mapped summaries and a reusable table pattern (`docs/research/2026-05-06-2035-initiative-screens.md:21-24`, `:74-83`, `:167-175`, `:181-183`, `:196-199`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/initiatives/page.tsx` | Replace direct fixture rendering with summary loading through `initiatives-api` + mapper and make each row open the new detail route | Research identifies direct fixture rendering as a divergence from the mature project pattern |
| `next-project/components/initiatives/initiatives-table.tsx` | Extract a dense initiative list component that mirrors project-table affordances while showing initiative-specific columns | The current list is the only initiative screen and needs a reusable, route-aware rendering surface |
| `next-project/messages/pt-BR.json` | Add list-specific copy for any disabled/pending controls and new labels | The current "Nova iniciativa" control is dead and should not remain an unexplained affordance |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# visiting /pt-BR/initiatives renders the mapped summary list
# selecting a row opens /pt-BR/initiatives/[slug]
# the top-right initiative action is either intentionally disabled with copy or fully wired, but never dead
```

---

### [x] Phase 3: Converge the branches and validate initiative navigation

**Goal**: Reconcile the parallel branches so list, detail tabs, and global initiative entry points present one coherent experience.  
**Execution mode**: Sequential  
**Wave**: Wave 3  
**Depends on**: Phase 2A complete, Phase 2B complete, Phase 2C complete, Phase 2D complete  
**Can run alongside**: None  
**File ownership**: `next-project/app/[locale]/initiatives/[slug]/layout.tsx`, `next-project/app/[locale]/initiatives/page.tsx`, `next-project/messages/pt-BR.json`, `next-project/components/command-menu.tsx`  
**Research traceback**: Research flagged the broken initiative detail path, lack of initiative-specific components, and absence of frontend tests as the main integration risks that only show up once the separate initiative surfaces are wired together (`docs/research/2026-05-06-2035-initiative-screens.md:57-63`, `:181-183`, `:196-199`).

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/app/[locale]/initiatives/[slug]/layout.tsx` | Finalize tab ordering, breadcrumbs, and shared header copy once all child routes exist | This is the convergence point for all initiative detail branches |
| `next-project/app/[locale]/initiatives/page.tsx` | Ensure the list, filter chip, and detail entry affordances match the final route set and copy | The list is the primary launch point into the new experience |
| `next-project/components/command-menu.tsx` | Confirm initiative search results continue to point at valid detail routes and align labels with the new information architecture | Command menu links already assume the detail route exists, so it must remain correct after the rollout |
| `next-project/messages/pt-BR.json` | Reconcile final labels and empty-state copy across list/detail/work/documentation surfaces | Multiple initiative namespaces converge here and must stay consistent |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm dev
# navigate from /pt-BR/initiatives and the command menu into each initiative tab
# confirm the same initiative shows matching owner/contributors/deadline/progress context across overview, work, and documentation
```

---

## Risks & Mitigations

> Source every risk from the research document's Constraints & Risks section. Add any new risks identified during planning. Don't leave this section empty — if the research identified risks, they belong here.

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Existing navigation already points to non-existent initiative detail URLs, so partial work could leave the app in a deeper broken state | Med | High | Land the detail shell in Phase 1 before changing list/detail entry points, and do not ship initiative UI changes without a working `/initiatives/[slug]` route |
| The current mutation pattern collapses failures into a small set of error keys and there is no initiative action layer yet | High | Med | Keep the first rollout read-first, and only leave controls enabled when their backing behavior actually exists |
| The current people-role precedent is ambiguous because projects mix dynamic and hardcoded person chips | Med | Med | Define explicit owner vs contributor shapes in the initiative mapper and use initiative-specific properties components instead of copying the project chip surface blindly |
| No frontend tests exist for initiative routes or component behavior, so regressions could slip through integration work | High | High | Make the convergence phase include a documented manual smoke path across list, tabs, and command-menu entry points, and keep every phase individually lint-clean |
| Progress is currently a standalone numeric field, so migrating to task-derived progress could create mismatches between summary and detail views | Med | Med | Compute the displayed progress from task state in one mapper layer and have both list and detail screens consume that same derived value |

---

## Constraints

> Non-negotiable facts the implementation must work within. Source these from the research.

- **Current initiative model is too small**: The shipped initiative shape does not include documentation, tasks, contributors/actors, or related-project data, so those fields must be introduced before screen work can consume them. — Evidence: `next-project/lib/data.ts:72-83`
- **Progress is currently stored as a direct number**: The existing UI reads `progress` directly, so any task-driven roll-up must preserve a single displayed source of truth across list and detail screens. — Evidence: `next-project/lib/data.ts:77-82`, `next-project/app/[locale]/initiatives/page.tsx:76-80`
- **Initiatives are still mock-backed**: There is no initiative API, mapper, or mutation layer today, and `next-project/lib/data.ts` remains placeholder application data rather than a production contract. — Evidence: `next-project/app/[locale]/initiatives/page.tsx:6-10`, `next-project/lib/data.ts:471-508`, `.github/instructions/next-project.instructions.md:13-15`
- **Tabbed detail routes require new locale-prefixed files**: Matching the project detail pattern means adding new `app/[locale]/initiatives/[slug]/...` routes, not just more components on the list page. — Evidence: `next-project/app/[locale]/projects/[slug]/layout.tsx:21-28`, `next-project/components/project-tabs.tsx:18-44`

---

## Open Questions

> Questions that must be answered during or before implementation. If a question blocks a specific phase, say which one.

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| None. |  |  |

---

## Conventions to Follow

> Patterns the new code must adhere to. Source from the research document's Patterns & Conventions section.

- **Locale-prefixed App Router routes**: Keep initiative pages under `next-project/app/[locale]/...` and preserve route structure as part of the UI contract
- **Shared top chrome**: Use `next-project/components/page-header.tsx` for breadcrumbs/actions instead of inventing a separate initiative header shell
- **Tabbed detail shells**: Reuse the `next-project/components/project-tabs.tsx` pattern for initiative subroutes
- **Metadata via compact chips/cards**: Follow the `next-project/components/project-properties.tsx` precedent for owner, contributors, dates, and related resources
- **Progress bar plus numeric label**: Keep the thin-bar + percentage treatment already used on initiative and project screens
- **Documentation may be markdown-first or link-first**: Preserve the project documentation fallback behavior instead of forcing a single content mode
- **Token-driven surfaces and namespaced translations**: Stay inside `next-project/styles/globals.css` token usage and continue organizing copy by initiative-specific i18n namespaces

---

## Rollback

> If implementation fails mid-way, how do we restore a working state?

Revert commits from the highest incomplete phase onward and run `cd next-project && pnpm lint`, then smoke the last green surfaces (`/pt-BR/initiatives` and the last verified initiative detail tab) to confirm the app is back to a coherent pre-merge state.
