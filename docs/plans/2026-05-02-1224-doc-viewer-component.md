# Plan: DocViewer Component — Linear-style Documentation UI

**Date**: 2026-05-02 12:24  
**Planned by**: Claude (rpi-plan)  
**Research source**: Codebase exploration (no formal research doc — scope is well-understood)  
**Status**: Ready  
**Suggested branch**: `feat/doc-viewer`

---

## Goal

Create a `DocViewer.tsx` component that renders markdown content in a high-quality, read-only documentation UI that visually matches Linear's docs product. Currently the project has no documentation viewer. After implementation, the codebase will have a reusable component that accepts a `markdownContent: string` prop and renders it inside a 3-column layout (left nav sidebar, center prose, right table of contents), using the project's existing Linear dark theme tokens and `react-markdown` with full typography customization via `@tailwindcss/typography`.

---

## Design Decision

**Chosen approach**: Single self-contained `DocViewer.tsx` that owns layout, TOC extraction, and markdown rendering.  
**Reason**: The codebase already has all design tokens and sidebar patterns in place. A single component keeps the feature isolated, easy to test, and immediately usable from any page by passing `markdownContent` + optional `navItems`.  
**Alternatives considered**: Splitting into separate DocLayout / DocContent / DocTOC components was considered, but adds unnecessary indirection for a first implementation and can be refactored later if needed.

---

## Phases

---

### ✅ Phase 1: Install Dependencies

**Goal**: Add `react-markdown`, `remark-gfm`, `rehype-slug`, and `@tailwindcss/typography` to the project.  
**Depends on**: None  
**Research traceback**: `package.json` confirms none of these packages are present. Tailwind v4 is active (`@tailwindcss/postcss` in `postcss.config.mjs`), which requires `@tailwindcss/typography` v0.5.15+ for v4 compatibility.

#### Changes

| File | What changes | Why |
|------|-------------|-----|
| `next-project/package.json` | New deps: `react-markdown`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings` | Markdown rendering + heading anchors for TOC |
| `next-project/package.json` | New devDep: `@tailwindcss/typography` | Tailwind prose plugin for rich text styling |

#### Commands

```bash
cd next-project
npm install react-markdown remark-gfm rehype-slug rehype-autolink-headings
npm install -D @tailwindcss/typography
```

#### Verification

```bash
# Package present in node_modules
ls next-project/node_modules/react-markdown
ls next-project/node_modules/@tailwindcss/typography
```

---

### ✅ Phase 2: Configure Typography Plugin & Prose Custom Theme

**Goal**: Enable `@tailwindcss/typography` in Tailwind v4 and define Linear-style prose overrides directly in `globals.css`.  
**Depends on**: Phase 1 complete  
**Research traceback**: `globals.css` uses `@import 'tailwindcss'` (Tailwind v4 CSS-first config). In v4, plugins are registered with `@plugin` directive. The existing CSS variables (`--background`, `--muted-foreground`, `--border`, `--primary`, `--card`, etc.) map directly onto prose customization tokens.

#### Changes

| File | What changes | Why |
|------|-------------|-----|
| `next-project/app/globals.css` | Add `@plugin "@tailwindcss/typography"` | Activates prose classes |
| `next-project/app/globals.css` | Add `@layer base` prose CSS variables override block | Customizes headings, code blocks, blockquotes to match Linear design |

#### Prose customization spec:
- `--tw-prose-body`: `var(--foreground)` at 90% opacity
- `--tw-prose-headings`: `var(--foreground)` 
- `--tw-prose-links`: `var(--primary)`
- `--tw-prose-code`: `var(--foreground)`
- `--tw-prose-pre-bg`: `#161617`
- `--tw-prose-pre-code`: `oklch(0.88 0 0)`
- `--tw-prose-hr`: `var(--border)`
- `--tw-prose-quotes`: `var(--muted-foreground)`
- `--tw-prose-quote-borders`: `var(--primary)` (Linear-style colored left border)
- H2/H3: `margin-top: 2.5rem` with `padding-top: 0` (no border)
- H1: `font-weight: 600`, `letter-spacing: -0.02em`, `font-size: 2rem`
- `pre`: `border-radius: 0.5rem`, `border: 1px solid var(--border)`, font `var(--font-mono)`
- `code` (inline): `background: var(--card)`, `border-radius: 4px`, `padding: 2px 5px`, no backtick quotes
- `blockquote` (callout): `background: oklch(0.22 0.005 260)`, `border-left: 3px solid var(--primary)`, `border-radius: 0 6px 6px 0`, `padding: 0.75rem 1rem`, no italic

#### Verification

```bash
# No build errors
cd next-project && npm run build 2>&1 | tail -5
```

---

### ✅ Phase 3: Create `DocViewer.tsx`

**Goal**: Build the complete 3-column documentation viewer component with sidebar, prose area, and TOC.  
**Depends on**: Phase 2 complete  
**Research traceback**: `app-sidebar.tsx` provides the exact pattern for sidebar items and CSS token usage. The Linear screenshot shows: left nav (~220px fixed), center prose (max-w-[768px] centered, generous padding), right TOC (~200px sticky, shows H2/H3 with active highlight on scroll).

#### Changes

| File | What changes | Why |
|------|-------------|-----|
| `next-project/components/doc-viewer.tsx` | **Create** — full component | Core deliverable |
| `next-project/components/doc-viewer/doc-sidebar.tsx` | **Create** — left nav sub-component | Keeps DocViewer clean |
| `next-project/components/doc-viewer/doc-toc.tsx` | **Create** — right TOC sub-component with scroll spy | Keeps DocViewer clean |

#### Component API

```tsx
// DocViewer props
interface DocViewerProps {
  markdownContent: string
  navItems?: NavItem[]         // left sidebar items
  currentPath?: string         // highlights active sidebar item
}

interface NavItem {
  label: string
  href: string
  icon?: React.ReactNode
  children?: NavItem[]
}
```

#### DocViewer layout structure:

```
<div className="flex h-svh overflow-hidden bg-background">
  <DocSidebar />                          // w-[220px] shrink-0, fixed left nav
  <main className="flex-1 overflow-y-auto">
    <div className="flex gap-8 px-8 py-10 max-w-[1100px] mx-auto">
      <article className="flex-1 max-w-[768px]">
        <ReactMarkdown prose-lg ... />
      </article>
      <DocTOC headings={headings} />      // w-[200px] shrink-0 sticky top-10
    </div>
  </main>
</div>
```

#### TOC extraction logic:

```ts
// Parse H2/H3 headings from raw markdown string (no DOM needed)
function extractHeadings(markdown: string): Heading[] {
  const regex = /^(#{2,3})\s+(.+)$/gm
  // returns [{ level: 2|3, text, id: slugified-text }]
}
```

#### Scroll spy for active TOC item:

```ts
// Uses IntersectionObserver on heading elements
// Updates activeId state as user scrolls
```

#### ReactMarkdown usage:

```tsx
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  rehypePlugins={[rehypeSlug, [rehypeAutolinkHeadings, { behavior: 'wrap' }]]}
  className="prose prose-lg prose-invert max-w-none"
  components={{
    // Custom blockquote → Linear callout card
    // Custom pre/code → styled code block
    // Custom a → next/link for internal routes
  }}
/>
```

#### Verification

```bash
# TypeScript passes
cd next-project && npx tsc --noEmit 2>&1 | grep -i error | head -20
```

---

### ✅ Phase 4: Wire Up a Demo Docs Page

**Goal**: Create a `/docs` page that mounts `DocViewer` with sample markdown, proving end-to-end render.  
**Depends on**: Phase 3 complete  
**Research traceback**: `app/[locale]/` contains existing pages (`page.tsx`, `projects/`, `initiatives/`). Adding `docs/page.tsx` follows the exact same pattern.

#### Changes

| File | What changes | Why |
|------|-------------|-----|
| `next-project/app/[locale]/docs/page.tsx` | **Create** — renders `<DocViewer>` with sample content | Proves component works; also serves as usage example |

#### Sample markdown in the demo page covers:
- H1, H2, H3 headings (validates TOC extraction)
- Paragraphs with inline `code`
- Fenced code blocks (validates dark pre background)
- `>` blockquotes (validates callout styling)
- Unordered and ordered lists
- Links and bold/italic text

#### Verification

```bash
# Dev server starts, navigate to http://localhost:3000/docs
cd next-project && npm run dev &
sleep 5 && curl -s http://localhost:3000/docs | grep -i "docviewer\|<article" | head -5
```

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| `@tailwindcss/typography` v4 CSS variable names differ from v3 | Med | High | Verify `--tw-prose-*` variable names from plugin source before using; fall back to direct CSS overrides if needed |
| `rehype-autolink-headings` wraps heading text in `<a>`, clashing with prose link styles | Low | Med | Use `behavior: 'append'` with a custom icon instead of `'wrap'` if visual conflict appears |
| TOC scroll spy fires too aggressively on short sections | Low | Low | Use `rootMargin: '-20% 0px -70% 0px'` on IntersectionObserver to only activate when heading is near top of viewport |
| `react-markdown` + `rehype-slug` generates IDs that don't match the TOC slugs | Med | Med | Use the same slugify function in both `extractHeadings` and as a fallback; rehype-slug uses `github-slugger` so replicate that logic |

---

## Constraints

- **Tailwind v4 CSS-first**: No `tailwind.config.js` exists. All customization must go in `globals.css` using `@plugin`, `@theme`, and `@layer` directives.
- **App Router + next-intl**: The docs page must be placed under `app/[locale]/docs/` and use `"use client"` only where interactivity (scroll spy) is needed — the page shell can be a Server Component.
- **No toolbar or editing UI**: `DocViewer` is read-only. No draft/edit state, no toolbar, no input borders visible.
- **Design tokens only**: All colors must use existing CSS variables from `globals.css`, not hardcoded hex values (except `#161617` for code block background, which is intentionally darker than `--background`).

---

## Open Questions

| Question | Blocks | How to resolve |
|----------|--------|----------------|
| Should `DocViewer`'s left sidebar reuse `AppSidebar` or be its own separate component? | Phase 3 | The Linear docs sidebar is structurally different (doc sections vs. app nav) — create `DocSidebar` as a separate, simpler component. AppSidebar stays for the app shell. |

Question resolved above — no user input needed.

---

## Conventions to Follow

- **CSS variables for colors**: All color values use `var(--token)` from `globals.css` — evidenced throughout `app-sidebar.tsx`
- **`cn()` for class merging**: `import { cn } from "@/lib/utils"` — used in every existing component
- **`"use client"` only where needed**: Server Components by default, `"use client"` only for interactive hooks (scroll spy, active state)
- **Lucide icons**: `lucide-react` is the project's icon library — use it for any icons in the sidebar
- **TypeScript strict**: No `any` types; all props interfaces explicitly typed
- **File naming**: `kebab-case.tsx` — matches all existing files in `components/`

---

## Rollback

Revert commits from Phase 3 onwards and run `npx tsc --noEmit` to confirm clean state. Phase 1 (deps) and Phase 2 (CSS) are safe to keep as they don't break anything.
