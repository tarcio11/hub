---
applyTo: "nest-project/**/*.ts,nest-project/package.json,nest-project/compose.yaml,nest-project/tsconfig*.json,nest-project/eslint.config.mjs"
description: "Use for NestJS backend work in nest-project: modules, controllers, services, tests, Docker compose, or backend architecture changes."
---

# nest-project instructions

- Use `npm`, not `pnpm`, in `nest-project/`.
- Validate backend changes with the narrowest relevant command first: `npm run test`, `npm run test:e2e`, `npm run lint`, or `npm run build`.
- Prefer feature-oriented NestJS modules once the app grows; avoid stuffing new behavior into `app.controller.ts` and `app.service.ts` unless the change is intentionally starter-level.
- When adding tests, follow [../../.agents/skills/testing-guide-nestjs-project/SKILL.md](../../.agents/skills/testing-guide-nestjs-project/SKILL.md) for the correct test layer.
- When adding persistence, follow [../../.agents/skills/typeorm/SKILL.md](../../.agents/skills/typeorm/SKILL.md) and avoid ad-hoc SQL or implicit schema drift.
- `compose.yaml` provides local PostgreSQL, but persistence is not wired yet. Confirm the app-side integration before documenting database support as complete.
- The backend README is generic starter content; use `package.json`, source files, and docs under [../../docs/](../../docs/) as the authoritative project context.
