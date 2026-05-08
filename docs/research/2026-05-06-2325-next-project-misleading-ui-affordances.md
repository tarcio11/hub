# Research: Next.js frontend misleading UI affordances

**Date**: 2026-05-06 23:25  
**Researched by**: Claude (rpi-research)  
**Status**: Complete  
**Informs**: Cleanup plan for removing or hiding misleading UI affordances in `next-project/`

---

## Summary

> This investigation mapped the visible navigation and action surfaces in `next-project/` to identify UI that suggests functionality the app does not currently provide. The most important finding is that the global shell exposes multiple non-existent destinations and placeholder controls from centralized components: the sidebar and command menu point to routes that do not exist, while list/detail screens and shared headers render disabled or handler-less affordances that appear product-ready. Because these controls are mounted from shared shell components, the cleanup is cross-cutting even though the visual issues appear on many different screens.

---

## File Map

### Primary Files
| File | Description | Key exports |
|------|-------------|-------------|
| `next-project/app/[locale]/layout.tsx` | Locale root layout that mounts the global app shell on every screen | `RootLayout` |
| `next-project/components/app-shell.tsx` | Persistent application shell that renders the sidebar, page content, and command menu | `AppShell` |
| `next-project/components/app-sidebar.tsx` | Left navigation for workspace, integrations, teams, and utility actions | `AppSidebar` |
| `next-project/components/command-menu.tsx` | Keyboard command palette with navigation, projects, initiatives, and integrations groups | `CommandMenu` |
| `next-project/app/[locale]/projects/page.tsx` | Projects list screen with disabled list-toolbar controls | default page component |
| `next-project/app/[locale]/initiatives/page.tsx` | Initiatives list screen with a disabled creation CTA and disabled list-toolbar controls | default page component |
| `next-project/app/[locale]/projects/[slug]/layout.tsx` | Project detail shell with tabs and disabled detail-toolbar controls | default layout component |
| `next-project/app/[locale]/initiatives/[slug]/layout.tsx` | Initiative detail shell with tabs and disabled detail-toolbar controls | default layout component |
| `next-project/components/page-header.tsx` | Shared top header that renders icon-only actions across screens | `PageHeader`, `HeaderIconButton` |
| `next-project/components/projects/project-activity-panel.tsx` | Activity composer containing the disabled attachment affordance | `ProjectActivityPanel` |
| `next-project/components/projects/project-documentation-actions.tsx` | Documentation action bar containing the disabled search affordance | `ProjectDocumentationActions` |

### Supporting Files
| File | Description | Used by |
|------|-------------|---------|
| `next-project/app/[locale]/page.tsx` | Locale root redirect that sends users to `/projects` | `app/[locale]/layout.tsx` |
| `next-project/messages/pt-BR.json` | Locale copy for navigation labels and pending/disabled affordances | All primary UI surfaces |
| `next-project/lib/data.ts` | Mock `projects` array used by the command-menu project section | `components/command-menu.tsx` |
| `next-project/lib/projects-api.ts` | Server-only projects API client | `app/[locale]/projects/page.tsx`, `app/[locale]/projects/[slug]/layout.tsx` |
| `next-project/lib/initiatives-api.ts` | Server-only initiatives API client | `app/[locale]/initiatives/page.tsx`, `app/[locale]/initiatives/[slug]/layout.tsx`, `app/api/internal/initiative-command-items/route.ts` |
| `next-project/app/api/internal/initiative-command-items/route.ts` | Internal route used by the command menu to load initiatives | `components/command-menu.tsx` |

### Test Files
| File | What it tests | Coverage gaps |
|------|--------------|---------------|
| `None found.` | No `.test.*` or `.spec.*` files were found under `next-project/`, and `next-project/package.json:5-10` defines no test script beyond linting. | Navigation visibility, dead routes, disabled-placeholder rendering, and header/sidebar action behavior are unverified. |

### Missing Files
> Files that should exist but don't. Each entry explains why the absence matters.

- `next-project/app/[locale]/inbox/page.tsx` — **Missing**: `AppSidebar` and `CommandMenu` expose `/inbox`, but no route file exists. This means a visible navigation destination has no implementation.
- `next-project/app/[locale]/my-docs/page.tsx` — **Missing**: `AppSidebar` exposes `/my-docs`, but no route file exists. This means a visible workspace destination has no implementation.
- `next-project/app/[locale]/views/page.tsx` — **Missing**: `AppSidebar` and `CommandMenu` expose `/views`, but no route file exists. This means the same dead destination appears in two navigation surfaces.
- `next-project/app/[locale]/more/page.tsx` — **Missing**: `AppSidebar` exposes `/more`, but no route file exists. This means a visible workspace destination has no implementation.
- `next-project/app/[locale]/integrations/**` — **Missing**: `AppSidebar` and `CommandMenu` expose integration routes, but no route files exist. This means the app advertises integrations it does not currently serve.
- `next-project/app/[locale]/teams/**` — **Missing**: `AppSidebar` exposes team-scoped routes, but no route files exist. This means the team section is present without backing screens.
- `next-project/app/[locale]/invite/page.tsx` — **Missing**: `AppSidebar` exposes `/invite`, but no route file exists. This means a visible CTA points to no implementation.
- `next-project/app/[locale]/connect-github/page.tsx` — **Missing**: `AppSidebar` exposes `/connect-github`, but no route file exists. This means a visible CTA points to no implementation.
- `next-project/**/*.test.tsx` — **Missing**: No UI tests exist for the global shell, navigation, or placeholder controls. This means regressions in removed/hidden affordances would not be automatically detected.
- `next-project/lib/feature-flags.ts` — **Missing**: No centralized feature-availability map was found. This means placeholder affordances are hardcoded per component.

---

## How It Works

> Evidence-based explanation of the code's behavior. No opinions. No suggestions.
> Cite file:line for every non-trivial claim.

### Entry Point & Data Flow

`next-project/app/[locale]/page.tsx:3-10` — The locale root redirects users to `/projects`, making the projects list the default landing view.  
→ `next-project/app/[locale]/layout.tsx:58-61` — Every locale route is wrapped with `AppShell`.  
→ `next-project/components/app-shell.tsx:23-27` — `AppShell` always renders `AppSidebar` on the left and `CommandMenu` alongside the page content.  
→ `next-project/components/app-sidebar.tsx:75-182` — The sidebar renders visible links for workspace, integrations, teams, and trial actions, including destinations such as `/inbox`, `/my-docs`, `/views`, `/more`, `/integrations/*`, `/teams/tarcio/*`, `/invite`, and `/connect-github`.  
→ `next-project/components/command-menu.tsx:78-153` — The command menu renders a second navigation surface with `/projects`, `/initiatives`, `/inbox`, `/views`, and multiple `/integrations/*` destinations.  
→ `next-project/app/[locale]/projects/page.tsx:10-14` — The projects list awaits `getProjectSummaries()` and maps the response into table rows.  
→ `next-project/lib/projects-api.ts:172-181` — `getProjectSummaries()` calls the projects API client, which reaches `fetch()` through `requestProjectsApi()`.  
→ `next-project/lib/projects-api.ts:140-152` — The client targets `process.env.PROJECTS_API_BASE_URL ?? "http://127.0.0.1:3000/api/v1"`, making the list screens depend on a backend API rather than the mock dataset.  
→ `next-project/app/[locale]/initiatives/page.tsx:9-13` and `next-project/lib/initiatives-api.ts:123-132` — The initiatives list follows the same server-component pattern against `/initiatives`.  
→ `next-project/components/command-menu.tsx:48-55` and `next-project/app/api/internal/initiative-command-items/route.ts:4-14` — The command menu loads initiatives from an internal API route, but `next-project/components/command-menu.tsx:16` and `next-project/components/command-menu.tsx:99-105` load the projects section from the mock `projects` array in `next-project/lib/data.ts:74-240`.

### Key Components

**`AppShell`** — `next-project/components/app-shell.tsx:7-27`  
- **Does**: Mounts the persistent shell used by all locale routes.  
- **Takes**: `children`.  
- **Returns**: Sidebar, page content, and command menu in a single flex layout.  
- **Assumes**: The same global navigation surfaces should appear on every locale route.

**`AppSidebar`** — `next-project/components/app-sidebar.tsx:28-196`  
- **Does**: Renders the left navigation and utility icon buttons.  
- **Takes**: `onOpenCommandMenu`.  
- **Returns**: Workspace, integrations, teams, and CTA links plus non-link icon buttons.  
- **Assumes**: Every `href` target exists, and utility buttons can appear interactive without disabled state.

**`CommandMenu`** — `next-project/components/command-menu.tsx:30-157`  
- **Does**: Provides keyboard navigation and searchable command groups.  
- **Takes**: `open`, `onOpenChange`.  
- **Returns**: Command groups for navigation, projects, initiatives, and integrations.  
- **Assumes**: Static destinations such as `/inbox`, `/views`, and `/integrations/*` exist, and the mock `projects` list is acceptable as a navigation source.

**`ProjectsPage`** — `next-project/app/[locale]/projects/page.tsx:9-73`  
- **Does**: Fetches project summaries and renders the projects list screen.  
- **Takes**: No props.  
- **Returns**: Page header, create dialog, and list toolbar.  
- **Assumes**: Backend `/projects` is reachable and disabled toolbar controls can remain visible to users.

**`InitiativesPage`** — `next-project/app/[locale]/initiatives/page.tsx:8-82`  
- **Does**: Fetches initiative summaries and renders the initiatives list screen.  
- **Takes**: No props.  
- **Returns**: Page header, a disabled create button, and list toolbar.  
- **Assumes**: Backend `/initiatives` is reachable and disabled create/toolbar controls can remain visible to users.

**`ProjectLayout`** — `next-project/app/[locale]/projects/[slug]/layout.tsx:13-86`  
- **Does**: Loads project detail data and renders the project detail shell.  
- **Takes**: `params.slug`, `children`.  
- **Returns**: Shared page header, tabs, and detail-toolbar icon buttons.  
- **Assumes**: Detail pages should show favorite/more actions and disabled toolbar controls.

**`InitiativeLayout`** — `next-project/app/[locale]/initiatives/[slug]/layout.tsx:14-86`  
- **Does**: Loads initiative detail data and renders the initiative detail shell.  
- **Takes**: `params.slug`, `children`.  
- **Returns**: Shared page header, tabs, and detail-toolbar icon buttons.  
- **Assumes**: Detail pages should show favorite/more actions and disabled toolbar controls.

**`PageHeader`** — `next-project/components/page-header.tsx:22-110`  
- **Does**: Renders the top bar shared by list and detail screens.  
- **Takes**: `crumbs`, `actions`, `showFavorite`.  
- **Returns**: Breadcrumbs plus copy-link, notifications, favorite, and more-options icon buttons.  
- **Assumes**: Those actions can be rendered without explicit click handlers or disabled treatment.

**`ProjectActivityPanel`** — `next-project/components/projects/project-activity-panel.tsx:238-259`  
- **Does**: Renders the composer footer in the project activity timeline.  
- **Takes**: Form state and translations.  
- **Returns**: A disabled attach-file button alongside the submit action.  
- **Assumes**: Showing a disabled attachment affordance is acceptable until upload-in-comments exists.

**`ProjectDocumentationActions`** — `next-project/components/projects/project-documentation-actions.tsx:128-305`  
- **Does**: Renders search, upload, and add-link controls for project documentation.  
- **Takes**: Current detail state, translations, and mutation helpers.  
- **Returns**: A disabled search control plus active upload and add-link dialogs.  
- **Assumes**: Showing a disabled search affordance and helper text is acceptable until documentation query/search exists.

### Call Chain to Bedrock

```text
User lands on the locale root
  → next-project/app/[locale]/page.tsx:3-10 — redirects to /projects
    → next-project/app/[locale]/layout.tsx:58-61 — mounts AppShell for the route
      → next-project/components/app-shell.tsx:23-27 — renders AppSidebar and CommandMenu
        → next-project/components/app-sidebar.tsx:92-102 — user can navigate to /projects
          → next-project/app/[locale]/projects/page.tsx:10-14 — fetches project summaries
            → next-project/lib/projects-api.ts:172-181 — calls requestProjectsApi("/projects")
              → next-project/lib/projects-api.ts:149-152 — fetches ${PROJECTS_API_BASE_URL}/projects
                → [external boundary: backend HTTP API]
```

---

## Patterns & Conventions

> How does this area of the codebase work stylistically? What's the "how we do things here"?

### Conventions in Use
| Pattern | Example | Notes |
|---------|---------|-------|
| Global shell | `RootLayout` mounts `AppShell` | Shared shell is injected for every locale route at `next-project/app/[locale]/layout.tsx:58-61`. |
| Shared icon-action primitive | `HeaderIconButton` | Icon-only toolbar actions are standardized in `next-project/components/page-header.tsx:97-110`. |
| Pending feature treatment | `disabled` + `title={t("toolbarPending")}` | Reused across list/detail toolbars at `next-project/app/[locale]/projects/page.tsx:36-63`, `next-project/app/[locale]/initiatives/page.tsx:24-72`, `next-project/app/[locale]/projects/[slug]/layout.tsx:58-78`, and `next-project/app/[locale]/initiatives/[slug]/layout.tsx:58-78`. |
| Centralized pending copy | `toolbarPending`, `createPending`, `attachFileDisabled`, `searchDisabled` | Locale strings live in `next-project/messages/pt-BR.json:71-258`. |
| Server-component data fetch | `ProjectsPage` / `InitiativesPage` await API clients directly | List/detail screens fetch in server components instead of client-side hooks. |
| Internal command-menu data route | `fetch("/api/internal/initiative-command-items")` | Initiatives in the command menu come from an internal route, not from inline mock data. |

### Inconsistencies
> Places where this area diverges from project conventions, or where patterns are applied differently than elsewhere.

- `next-project/components/app-sidebar.tsx:75-182` and `next-project/components/command-menu.tsx:78-153` expose unavailable routes as ordinary navigation items, while list/detail screens represent unavailable functionality with disabled-state messaging.
- `next-project/components/page-header.tsx:29-34` and `next-project/components/page-header.tsx:83-90` render active-looking header actions without handlers or disabled treatment.
- `next-project/components/app-sidebar.tsx:45-69` and `next-project/components/app-sidebar.tsx:186-193` render active-looking workspace-switcher, new-item, and help buttons without handlers or disabled treatment.
- `next-project/components/command-menu.tsx:16` and `next-project/components/command-menu.tsx:99-105` use mock project data for navigation, while the projects list/detail screens use backend API clients at `next-project/lib/projects-api.ts:172-181`.
- `next-project/package.json:5-10` provides linting but no test script, and no UI test files were found under `next-project/`.

---

## Constraints & Risks

> What must the plan account for? What is fragile? What would break if changed?

- **Constraint**: The sidebar and command menu are mounted globally for every locale route through `AppShell`, so navigation cleanup affects every screen rather than one route at a time. — Evidence: `next-project/app/[locale]/layout.tsx:58-61`, `next-project/components/app-shell.tsx:23-27`
- **Constraint**: Pending-feature copy is centralized in `messages/pt-BR.json`, so removing placeholder controls also changes which translation keys remain used. — Evidence: `next-project/messages/pt-BR.json:71-258`
- **Constraint**: Projects and initiatives screens depend on backend HTTP APIs instead of the mock dataset, so UI cleanup cannot assume all data-facing screens are demo-only. — Evidence: `next-project/app/[locale]/projects/page.tsx:10-14`, `next-project/lib/projects-api.ts:140-181`, `next-project/app/[locale]/initiatives/page.tsx:9-13`, `next-project/lib/initiatives-api.ts:91-132`
- **Risk**: The command menu project section and the projects pages do not share the same source of truth, so leaving one untouched can preserve inconsistencies even if the other navigation is cleaned up. — Evidence: `next-project/components/command-menu.tsx:16`, `next-project/components/command-menu.tsx:99-105`, `next-project/lib/data.ts:74-240`, `next-project/lib/projects-api.ts:172-181`
- **Risk**: Shared header and sidebar utility buttons use hover styling and no disabled state, so they appear actionable even though no handlers are attached. — Evidence: `next-project/components/page-header.tsx:29-34`, `next-project/components/page-header.tsx:83-90`, `next-project/components/app-sidebar.tsx:45-69`, `next-project/components/app-sidebar.tsx:186-193`
- **Risk**: No automated test coverage exists for navigation or placeholder controls, so cleanup regressions must be detected manually. — Evidence: `next-project/package.json:5-10`, no `.test.*` or `.spec.*` files found under `next-project/`

---

## Open Questions

> What this research could not answer. Each question includes what would resolve it.

| Question | Why it matters | How to answer it |
|----------|---------------|-----------------|
| Are the sidebar utility buttons (workspace switcher, new item, help) and shared header actions intentionally reserved for near-term use, or should they disappear entirely from the product UI? | The cleanup differs if these controls should be hidden temporarily versus removed from the product surface altogether. | Confirm expected near-term scope with product/design. |
| Should the command-menu project list stay on mock data, or is it expected to align with the backend-backed projects list before this cleanup lands? | The command menu currently presents a different project inventory than the main list, which affects whether cleanup is limited to affordances or also includes data-source alignment. | Confirm product scope for the command palette and inspect upcoming backend-integration work. |
| Is the `/[locale]/design-system` route intended to remain manually reachable during product usage? | It is an exposed app route under `app/[locale]/design-system/page.tsx`, but it is not part of the main shell navigation and may affect what is considered user-facing cleanup scope. | Confirm intended audience for the design-system route. |

---

R = You can clean everything, just leave the design system, which is for internal use. The mock data can also be cleaned up.

---

## Chain of Evidence

> The full dependency/import chain for the primary scenario, from the outermost entry point to the deepest boundary. This is the "flight recorder" of the system — useful for tracing back from a failure.

```text
[External trigger: user opens the locale root]
  → next-project/app/[locale]/page.tsx          (redirects to /projects)
    → next-project/app/[locale]/layout.tsx      (mounts AppShell and locale providers)
      → next-project/components/app-shell.tsx   (renders AppSidebar + page content + CommandMenu)
        → next-project/components/app-sidebar.tsx (surface for global navigation)
          → next-project/app/[locale]/projects/page.tsx (projects landing screen)
            → next-project/lib/projects-api.ts  (HTTP client for projects)
              → [boundary: backend API via fetch()]
```
