export type ProjectsMutationErrorKey =
  | "validation"
  | "conflict"
  | "notFound"
  | "generic"

export interface ProjectsMutationState {
  status: "idle" | "success" | "error"
  errorKey?: ProjectsMutationErrorKey
  createdSlug?: string
}

export const initialProjectsMutationState: ProjectsMutationState = {
  status: "idle",
}
