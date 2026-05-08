"use client"

import type { ProjectsMutationErrorKey } from "@/lib/projects-mutation-state"

export function ProjectsMutationError({
  errorKey,
  t,
}: {
  errorKey?: ProjectsMutationErrorKey
  t: (key: string) => string
}) {
  if (!errorKey) {
    return null
  }

  return (
    <p
      role="alert"
      className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
    >
      {t(`errors.${errorKey}`)}
    </p>
  )
}
