# AGENTS.md

This repository has two active apps plus a docs-driven delivery workflow.

## Monorepo Map

- `next-project/`: Next.js 16 App Router frontend, `pnpm`-managed, pt-BR locale prefix via `next-intl`.
- `nest-project/`: NestJS 11 backend, `npm`-managed, currently close to starter-template maturity.
- `docs/`: canonical research, plans, and validation artifacts. Prefer linking to these docs instead of restating them.
- `.agents/skills/`: repository skills for NestJS architecture, TypeORM, and nest-project testing.

## Working Rules

- Start from the app you are changing; do not assume frontend and backend share tooling.
- Use `pnpm` commands inside `next-project/` and `npm` commands inside `nest-project/`.
- Treat `docs/research/`, `docs/plans/`, and `docs/validations/` as the source of truth for ongoing work. Link to them rather than duplicating their content.
- Follow the repo's RPI flow for substantive work: research, then plan, then implementation, then validation.
- A task is not done when partially validated. If any acceptance criterion is blocked or unverified, report that explicitly.

## Commands

### Frontend (`next-project/`)

- Install: `pnpm install`
- Dev: `pnpm dev`
- Build: `pnpm build`
- Start: `pnpm start`
- Lint: `pnpm lint`

### Backend (`nest-project/`)

- Install: `npm install`
- Dev: `npm run start:dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Unit tests: `npm run test`
- E2E tests: `npm run test:e2e`
- Coverage: `npm run test:cov`

## High-Value References

- Recent plans: [docs/plans/2026-05-02-0032-ptbr-localization.md](docs/plans/2026-05-02-0032-ptbr-localization.md), [docs/plans/2026-05-02-1224-doc-viewer-component.md](docs/plans/2026-05-02-1224-doc-viewer-component.md)
- Recent research: [docs/research/2026-05-01-2349-ptbr-localization.md](docs/research/2026-05-01-2349-ptbr-localization.md), [docs/research/2026-05-02-1118-documentation-editor-notion-like.md](docs/research/2026-05-02-1118-documentation-editor-notion-like.md)
- Validation example: [docs/validations/2026-05-02-1316-ptbr-localization.md](docs/validations/2026-05-02-1316-ptbr-localization.md)
- NestJS implementation guardrails: [.agents/skills/nestjs-best-practices/SKILL.md](.agents/skills/nestjs-best-practices/SKILL.md)
- NestJS test guidance: [.agents/skills/testing-guide-nestjs-project/SKILL.md](.agents/skills/testing-guide-nestjs-project/SKILL.md)
- TypeORM guidance: [.agents/skills/typeorm/SKILL.md](.agents/skills/typeorm/SKILL.md)

## Project-Specific Warnings

- `next-project/next.config.mjs` currently sets `typescript.ignoreBuildErrors = true`; do not treat a successful `pnpm build` as proof that types are clean.
- Frontend localization is currently hard-coded to `pt-BR` with locale-prefixed routes.
- Backend still lacks feature modules and persistence wiring; prefer small, explicit module boundaries when expanding it.
- The backend README is still the Nest starter README; prefer `package.json` and workspace docs over README assumptions.

## When To Add More Context

- Add or update scoped instruction files under `.github/instructions/` when a rule only applies to part of the repo.
- Add or update a skill when the workflow is multi-step and should be invoked on demand rather than loaded globally.
