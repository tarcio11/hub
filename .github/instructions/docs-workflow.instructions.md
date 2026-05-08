---
applyTo: "docs/**/*.md,*.md"
description: "Use for repository docs, plans, research, and validation artifacts. Keeps the RPI workflow and naming conventions consistent."
---

# docs workflow instructions

- Treat `docs/` as the canonical place for project decisions and delivery evidence.
- Follow the repository RPI flow: research in `docs/research/`, plans in `docs/plans/`, validation in `docs/validations/`.
- Reuse the existing timestamp naming pattern `YYYY-MM-DD-HHMM-title.md` for new research, plan, and validation files.
- Prefer linking to existing docs such as [../../docs/prd.md](../../docs/prd.md), [../../docs/frontend-spec.md](../../docs/frontend-spec.md), and [../../docs/backend-spec.md](../../docs/backend-spec.md) instead of copying their content.
- Validation should state blockers clearly; partial completion is not equivalent to done.
- Keep plan and validation documents cross-linked when one is derived from the other.
