# Plan: Remove misleading UI affordances in next-project

**Date**: 2026-05-06 23:43  
**Planned by**: Claude (rpi-plan)  
**Research source**: `docs/research/2026-05-06-2325-next-project-misleading-ui-affordances.md`  
**Status**: Ready  
**Suggested branch**: `fix/next-ui-affordance-cleanup`

---

## Goal

> Change `next-project/` from a UI that advertises dead routes, inert icon buttons, and mock-backed command-menu project items into a UI that only exposes implemented navigation and genuinely supported actions. After this cleanup, the global shell, list/detail pages, and project sub-surfaces should stop implying near-term functionality that does not exist, while `/[locale]/design-system` remains available only as an internal, manually reached route.

---

## Design Decision

> Which approach was chosen and why. Reference specific findings from the research document that justify the choice.

**Chosen approach**: Remove unsupported affordances, stabilize a small shared availability contract, and switch the command-menu projects group off mock data before cleaning the visible shell and page-local controls.  
**Reason**: The research shows the misleading behavior is centralized in globally mounted shell components (`next-project/app/[locale]/layout.tsx:58-61`, `next-project/components/app-shell.tsx:23-27`), that the sidebar and command menu point to routes that do not exist (`next-project/components/app-sidebar.tsx:75-182`, `next-project/components/command-menu.tsx:78-153`), that header/sidebar utility buttons look active without handlers (`next-project/components/page-header.tsx:29-34`, `next-project/components/page-header.tsx:83-90`, `next-project/components/app-sidebar.tsx:45-69`, `next-project/components/app-sidebar.tsx:186-193`), and that the command-menu projects group still reads from mock data while the main project surfaces use the backend API (`next-project/components/command-menu.tsx:16`, `next-project/components/command-menu.tsx:99-105`, `next-project/lib/projects-api.ts:172-181`). The research follow-up answer also narrowed scope: clean everything user-facing, keep the design system internal-only, and clean up the mock data.  
**Alternatives considered**: Keep the placeholders visible with disabled states or add stub routes for the dead destinations. This was set aside because the research already identified the current disabled/placeholder treatment as misleading, and adding stubs would preserve empty product promises instead of removing them.

---

## Execution Strategy

> Make the dependency graph explicit before listing phases. Show the serial spine, where parallel work begins, and where branches converge again.

**Serial spine**: First lock the supported-affordance contract in one shared place and remove the command menu's dependency on mock project data. Downstream cleanup work should not start until the surviving shell destinations and action policy are explicit.  
**Parallelization summary**: After Phase 1, shell-surface cleanup and page-local affordance cleanup can run in parallel. Phase 2A owns the globally mounted shell files; Phase 2B owns the shared header plus list/detail and project-surface controls. They become parallel-safe once the affordance contract is stable and the command-menu projects source is no longer in flux.  
**Convergence point**: Phase 3 reconciles locale copy and dead code, then validates the integrated shell/page experience so no exposed navigation leads to 404s and no removed controls still leave dangling translation or import usage.

| Wave | Execution mode | Phases in wave | Unblocked by | Why parallel-safe (or why serial) | Merge / convergence check |
|------|----------------|----------------|--------------|-----------------------------------|---------------------------|
| Wave 1 | Sequential | Phase 1 | None | This is the serial path because it establishes the supported-affordance contract and removes the command menu's mock-data dependency, both of which downstream phases must agree on. | Command-menu projects load through the internal/backend-backed path, and the shared affordance contract clearly enumerates which routes/actions remain exposed. |
| Wave 2 | Parallel | Phase 2A, Phase 2B | Phase 1 | Parallel-safe because the branches then own mostly disjoint files: shell navigation in `components/app-sidebar.tsx` and `components/command-menu.tsx` versus shared header/list/detail/project-surface files. Both branches read the same stable affordance contract rather than redefining availability ad hoc. | A manual sweep across the shell and representative pages shows remaining controls line up with implemented behavior; any string and dead-code cleanup is deferred to Wave 3. |
| Wave 3 | Sequential | Phase 3 | Phase 2A and Phase 2B | Serial again because both branches converge on `messages/pt-BR.json`, dead-code cleanup, and final integrated verification of the globally mounted shell. | Lint, explicit TypeScript checking, and a shell-to-detail route sweep confirm the final UI exposes only real routes/actions and still keeps `/pt-BR/design-system` off the main shell. |

---

## Phases

> Each phase must leave the codebase in a working, committable state. No phase may depend on a following phase to restore correctness.

---

### [x] Phase 1: Stabilize the affordance contract and command-menu project source

**Goal**: Define the supported user-facing affordances once and eliminate the command menu's mock-project dependency so later cleanup work uses a stable contract.  
**Execution mode**: Sequential  
**Wave**: Wave 1  
**Depends on**: None  
**Can run alongside**: None  
**File ownership**: `next-project/lib/feature-flags.ts`, `next-project/components/command-menu.tsx`, `next-project/app/api/internal/project-command-items/route.ts`  
**Research traceback**: The research explicitly called out the missing centralized feature-availability map, the command menu's mock `projects` source, and the mismatch between shell affordances and real product scope.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/lib/feature-flags.ts` | Add a small shared definition for which navigation groups and non-functional shell/header affordances should remain exposed during cleanup. | The research flagged the absence of a centralized availability map (`next-project/lib/feature-flags.ts` was listed as missing), which is why placeholder affordances are currently hardcoded per component. |
| `next-project/app/api/internal/project-command-items/route.ts` | Add an internal route, mirroring the initiative command-items pattern, so the command menu can load project items from the same backend-backed source family as the main project pages. | The command menu currently uses `next-project/lib/data.ts`, while the actual project screens use `next-project/lib/projects-api.ts`, creating an inconsistent source of truth. |
| `next-project/components/command-menu.tsx` | Consume the shared affordance contract for static navigation groups and switch the projects group away from `@/lib/data`. | The command menu is one of the two global surfaces exposing dead destinations and mock data. |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm exec tsc --noEmit
# Open /pt-BR/projects, invoke the command menu, and confirm the Projects group loads from the internal route while the remaining static destinations match the agreed supported-affordance contract.
```

---

### [x] Phase 2A: Clean globally mounted shell navigation

**Goal**: Remove or hide dead shell destinations and utility buttons that currently appear product-ready but have no backing implementation.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2B  
**File ownership**: `next-project/components/app-sidebar.tsx`, `next-project/components/command-menu.tsx`, `next-project/components/app-shell.tsx`  
**Research traceback**: The sidebar and command menu expose `/inbox`, `/my-docs`, `/views`, `/more`, integration routes, team routes, and CTA routes with no backing pages, and the sidebar utility buttons render active hover states without handlers.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/components/app-sidebar.tsx` | Remove unsupported workspace, integrations, team, and CTA destinations; remove or visually downgrade handler-less workspace-switcher/new/help controls so the sidebar exposes only implemented routes. | The sidebar is a globally mounted source of dead routes and active-looking inert controls. |
| `next-project/components/command-menu.tsx` | Remove dead navigation entries and unsupported integrations groups while preserving valid project and initiative navigation. | The command menu repeats several dead destinations from the sidebar and therefore must be cleaned in tandem. |
| `next-project/components/app-shell.tsx` | Apply any minimal layout cleanup needed after sidebar/menu affordances are reduced, without changing the shell mounting pattern. | The shell mounts these surfaces on every locale route, so any residual spacing or shell-level assumptions must stay coherent after the cleanup. |

#### Verification

```bash
cd next-project && pnpm lint
# From /pt-BR/projects and /pt-BR/initiatives, confirm the sidebar shows only implemented destinations and the command menu no longer offers selections that land on 404 routes.
```

---

### [x] Phase 2B: Remove page-local placeholder and handler-less actions

**Goal**: Strip out shared-header and page-local controls that imply functionality the app does not currently provide, while preserving the controls that already work.  
**Execution mode**: Parallel  
**Wave**: Wave 2  
**Depends on**: Phase 1 complete  
**Can run alongside**: Phase 2A  
**File ownership**: `next-project/components/page-header.tsx`, `next-project/app/[locale]/projects/page.tsx`, `next-project/app/[locale]/initiatives/page.tsx`, `next-project/app/[locale]/projects/[slug]/layout.tsx`, `next-project/app/[locale]/initiatives/[slug]/layout.tsx`, `next-project/components/projects/project-activity-panel.tsx`, `next-project/components/projects/project-documentation-actions.tsx`  
**Research traceback**: The shared header renders copy-link, notifications, favorite, and more-actions buttons without handlers; the projects and initiatives list/detail surfaces render disabled toolbar controls; the activity and documentation surfaces render disabled attachment/search affordances.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/components/page-header.tsx` | Make header utility actions opt-in so inert copy-link, notifications, favorite, and more buttons disappear unless a screen provides real behavior. | The shared header is currently a cross-cutting source of active-looking buttons with no handlers. |
| `next-project/app/[locale]/projects/page.tsx` and `next-project/app/[locale]/initiatives/page.tsx` | Remove disabled toolbar affordances that exist only as placeholders, while keeping working controls such as project creation intact. | The list pages currently show disabled group/filter/display/sidebar actions, and the initiatives screen also shows a disabled creation CTA. |
| `next-project/app/[locale]/projects/[slug]/layout.tsx` and `next-project/app/[locale]/initiatives/[slug]/layout.tsx` | Remove disabled detail-toolbar controls that imply unavailable filtering/display/sidebar behavior. | Both detail shells reuse the same pending toolbar pattern called out by the research. |
| `next-project/components/projects/project-activity-panel.tsx` and `next-project/components/projects/project-documentation-actions.tsx` | Remove the disabled attachment and documentation-search affordances while preserving the working comment submit, upload, and add-link flows. | These controls were singled out as misleading because they remain visible despite not being implemented. |

#### Verification

```bash
cd next-project && pnpm lint
# Visit /pt-BR/projects, /pt-BR/initiatives, one existing project detail route, and one existing initiative detail route; confirm only actionable controls remain and working dialogs/actions still behave as before.
```

---

### [x] Phase 3: Reconcile copy, prune leftovers, and run the integrated sweep

**Goal**: Remove now-unused copy and dead code after both cleanup branches land, then prove the remaining navigation/action surface is coherent end to end.  
**Execution mode**: Sequential  
**Wave**: Wave 3  
**Depends on**: Phase 2A complete and Phase 2B complete  
**Can run alongside**: None  
**File ownership**: `next-project/messages/pt-BR.json`, `next-project/lib/data.ts`, `next-project/components/command-menu.tsx`, `next-project/components/app-sidebar.tsx`  
**Research traceback**: Pending-feature copy is centralized in `messages/pt-BR.json`, the command menu's mock data was identified as a consistency risk, and the app has no automated UI coverage for these surfaces.

#### Changes

| File | What changes | Why (research finding) |
|------|-------------|------------------------|
| `next-project/messages/pt-BR.json` | Remove translation keys that only supported deleted routes or placeholder affordances, and keep copy aligned with the reduced shell/page surface. | The research highlighted that pending-feature copy is centralized, so string cleanup must be coordinated after UI cleanup. |
| `next-project/lib/data.ts` | Remove the now-unused mock project export or other leftovers once the command menu no longer depends on it. | The command menu's mock data was explicitly identified as a consistency risk and the user approved cleaning it up. |
| `next-project/components/command-menu.tsx` and `next-project/components/app-sidebar.tsx` | Perform final dead-import/dead-copy cleanup after the two branches converge. | Both shell surfaces are global and therefore need a final integrated pass once copy and data cleanup land. |

#### Verification

```bash
cd next-project && pnpm lint
cd next-project && pnpm exec tsc --noEmit
cd next-project && pnpm build
# Sweep the remaining sidebar and command-menu destinations from /pt-BR/projects, confirm none 404, and confirm /pt-BR/design-system remains manually reachable but absent from the main shell.
```

---

## Risks & Mitigations

> Source every risk from the research document's Constraints & Risks section. Add any new risks identified during planning. Don't leave this section empty — if the research identified risks, they belong here.

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| The sidebar and command menu are mounted globally, so a mistaken cleanup can break navigation across every locale route. | High | High | Keep the affordance contract on the serial path in Phase 1, then run a route sweep after Phase 2 and again in Phase 3 before considering the cleanup complete. |
| Centralized locale copy can drift from the final UI if string removal happens too early or inconsistently. | Med | Med | Defer translation pruning to the convergence phase and search for remaining key usage before deleting copy. |
| Switching the command menu off mock data could introduce a new broken loading path if it is not aligned with the existing backend-backed project flow. | Med | High | Mirror the existing internal initiative-command-items pattern and verify the project group in the live command menu before parallel cleanup starts. |
| Shared header and sidebar utility buttons currently look actionable without handlers; removing them may also expose layout assumptions that were hidden by those icons. | Med | Med | Give Phase 2B ownership of the shared header and let Phase 2A own shell spacing, then do an integrated layout pass in Phase 3. |
| No automated UI tests exist for these flows, so regressions can slip through if verification is vague. | High | Med | Keep every phase committable and attach explicit manual route/action checks to each phase instead of relying on a single final smoke test. |

---

## Constraints

> Non-negotiable facts the implementation must work within. Source these from the research.

- **Global shell mount**: The sidebar and command menu are mounted through `AppShell` for every locale route, so shell cleanup is app-wide rather than page-specific. — Evidence: `next-project/app/[locale]/layout.tsx:58-61`, `next-project/components/app-shell.tsx:23-27`
- **Centralized locale copy**: Pending and placeholder copy lives in one locale file, so deleting affordances requires coordinated translation cleanup. — Evidence: `next-project/messages/pt-BR.json:71-258`
- **Backend-backed project and initiative pages**: The main list/detail screens already use backend HTTP APIs, so cleanup cannot treat those surfaces as mock-only demos. — Evidence: `next-project/lib/projects-api.ts:140-181`, `next-project/lib/initiatives-api.ts:91-132`
- **Internal design-system route stays out of product navigation**: `/[locale]/design-system` should remain manually reachable for internal use but not be promoted in the main shell. — Evidence: `docs/research/2026-05-06-2325-next-project-misleading-ui-affordances.md`

---

## Open Questions

> Questions that must be answered during or before implementation. If a question blocks a specific phase, say which one.

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| *(or "None.")* |  |  |

---

## Conventions to Follow

> Patterns the new code must adhere to. Source from the research document's Patterns & Conventions section.

- **Global shell**: Keep `AppShell` mounted from `next-project/app/[locale]/layout.tsx:58-61`; cleanup should reduce misleading affordances, not fork the app into route-specific shells.
- **`getTranslations()` vs `useTranslations()` split**: Preserve server-component translations on route files and client-component translations inside shell/shared UI components, consistent with existing Next.js usage.
- **Shared icon-action primitive**: Reuse or narrow `HeaderIconButton` in `next-project/components/page-header.tsx:97-110` instead of creating one-off toolbar button styles.
- **Internal command-menu route pattern**: Mirror the existing `app/api/internal/initiative-command-items/route.ts` approach for any command-menu data that should not stay on inline mock data.

---

## Rollback

> If implementation fails mid-way, how do we restore a working state?

Revert commits from the failed phase onward, restore the last green phase, and rerun that phase's verification steps plus the Wave 3 shell route sweep to confirm the app is back to exposing only the previously verified affordances.
