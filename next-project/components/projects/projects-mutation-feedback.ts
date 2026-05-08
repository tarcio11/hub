"use client"

import { toast } from "sonner"
import type { ProjectsMutationErrorKey } from "@/lib/projects-mutation-state"

export function showProjectsMutationError(
  t: (key: string) => string,
  errorKey?: ProjectsMutationErrorKey,
) {
  toast.error(t(`errors.${errorKey ?? "generic"}`))
}

export function showProjectsMutationSuccess(message: string) {
  toast.success(message)
}
