---
applyTo: "next-project/app/**/*.ts,next-project/app/**/*.tsx,next-project/components/**/*.ts,next-project/components/**/*.tsx,next-project/lib/**/*.ts,next-project/lib/**/*.tsx,next-project/i18n/**/*.ts,next-project/messages/**/*.json,next-project/next.config.mjs,next-project/package.json"
description: "Use for Next.js frontend work in next-project: App Router routes, shared components, i18n, mock data, and UI architecture."
---

# next-project instructions

- Use `pnpm`, not `npm`, in `next-project/`.
- This app uses Next.js App Router on Next 16 with `next-intl`; keep locale-prefixed routing consistent with [../../next-project/i18n/routing.ts](../../next-project/i18n/routing.ts).
- The active locale set is currently only `pt-BR`. Do not introduce assumptions about multiple locales unless the task explicitly expands i18n.
- Prefer `getTranslations()` in server components and `useTranslations()` in client components, matching the existing split.
- Shared UI follows Radix primitives plus `class-variance-authority` and the `cn()` helper in [../../next-project/lib/utils.ts](../../next-project/lib/utils.ts). Reuse those patterns before inventing new ones.
- `next-project/lib/data.ts` is a mock-data layer. Treat it as placeholder application data, not a production API contract.
- `next-project/next.config.mjs` ignores TypeScript build errors. If you touch types, run a narrower check and do not rely on build success alone.
