"use server"

import {
  type ProjectDetailApiResponse,
  ProjectsApiError,
  postProjectsApiFormData,
  postProjectsApiJson,
} from "@/lib/projects-api"
import {
  type ProjectsMutationState,
} from "@/lib/projects-mutation-state"

export async function createProjectAction(
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    const project = await postProjectsApiJson<ProjectDetailApiResponse>("/projects", {
      name: getRequiredString(formData, "name"),
      slug: getOptionalString(formData, "slug"),
      summary: getRequiredString(formData, "summary"),
      description: getRequiredString(formData, "description"),
      status: getOptionalString(formData, "status"),
      priority: getOptionalString(formData, "priority"),
      targetDate: getOptionalString(formData, "targetDate"),
      lead: {
        name: getRequiredString(formData, "leadName"),
        initials: getRequiredString(formData, "leadInitials"),
        email: getRequiredString(formData, "leadEmail"),
      },
    })

    return {
      status: "success",
      createdSlug: project?.slug,
    }
  } catch (error) {
    return handleProjectsMutationError("create project", error)
  }
}

export async function createProjectMilestoneAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(`/projects/${encodeURIComponent(slug)}/milestones`, {
      title: getRequiredString(formData, "title"),
      description: getOptionalString(formData, "description"),
      status: getOptionalString(formData, "status"),
      dueDate: getOptionalString(formData, "dueDate"),
    })

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create milestone", error)
  }
}

export async function createProjectUpdateAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(
      `/projects/${encodeURIComponent(slug)}/activity/updates`,
      {
        body: getRequiredString(formData, "body"),
        healthSnapshot: getOptionalString(formData, "healthSnapshot"),
      },
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create activity update", error)
  }
}

export async function createProjectCommentAction(
  slug: string,
  activityEntryId: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(
      `/projects/${encodeURIComponent(slug)}/activity/${encodeURIComponent(activityEntryId)}/comments`,
      {
        body: getRequiredString(formData, "body"),
      },
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create activity comment", error)
  }
}

export async function createProjectReactionAction(
  slug: string,
  activityEntryId: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(
      `/projects/${encodeURIComponent(slug)}/activity/${encodeURIComponent(activityEntryId)}/reactions`,
      {
        emoji: getRequiredString(formData, "emoji"),
      },
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create activity reaction", error)
  }
}

export async function createProjectDocumentLinkAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(
      `/projects/${encodeURIComponent(slug)}/documents/links`,
      {
        title: getRequiredString(formData, "title"),
        source: getRequiredString(formData, "source"),
        url: getRequiredString(formData, "url"),
        author: getOptionalString(formData, "author"),
        sourceUpdatedAt: getOptionalString(formData, "sourceUpdatedAt"),
      },
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create document link", error)
  }
}

export async function uploadProjectDocumentAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiFormData(
      `/projects/${encodeURIComponent(slug)}/documents/uploads`,
      buildDocumentUploadFormData(formData),
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("upload document", error)
  }
}

export async function createProjectRepositoryAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(`/projects/${encodeURIComponent(slug)}/repositories`, {
      org: getRequiredString(formData, "org"),
      name: getRequiredString(formData, "name"),
      description: getRequiredString(formData, "description"),
      defaultBranch: getRequiredString(formData, "defaultBranch"),
      url: getRequiredString(formData, "url"),
      stars: getOptionalInteger(formData, "stars"),
      openPrs: getOptionalInteger(formData, "openPrs"),
      lastSyncedAt: getOptionalString(formData, "lastSyncedAt"),
    })

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create repository link", error)
  }
}

export async function createProjectArchitectureNoteAction(
  slug: string,
  _previousState: ProjectsMutationState,
  formData: FormData,
): Promise<ProjectsMutationState> {
  try {
    await postProjectsApiJson(
      `/projects/${encodeURIComponent(slug)}/architecture-notes`,
      {
        title: getRequiredString(formData, "title"),
        summary: getRequiredString(formData, "summary"),
        source: getRequiredString(formData, "source"),
        sourceUpdatedAt: getOptionalString(formData, "sourceUpdatedAt"),
      },
    )

    return { status: "success" }
  } catch (error) {
    return handleProjectsMutationError("create architecture note", error)
  }
}

function buildDocumentUploadFormData(formData: FormData) {
  const payload = new FormData()
  const file = formData.get("file")

  if (file instanceof File && file.size > 0) {
    payload.set("file", file)
  }

  appendOptionalFormValue(payload, "title", getOptionalString(formData, "title"))
  appendOptionalFormValue(payload, "author", getOptionalString(formData, "author"))
  appendOptionalFormValue(
    payload,
    "sourceUpdatedAt",
    getOptionalString(formData, "sourceUpdatedAt"),
  )

  return payload
}

function appendOptionalFormValue(
  formData: FormData,
  key: string,
  value: string | undefined,
) {
  if (value) {
    formData.set(key, value)
  }
}

function getRequiredString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim()
}

function getOptionalString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim()
  return value === "" ? undefined : value
}

function getOptionalInteger(formData: FormData, key: string) {
  const rawValue = getOptionalString(formData, key)

  if (!rawValue) {
    return undefined
  }

  const parsedValue = Number.parseInt(rawValue, 10)
  return Number.isNaN(parsedValue) ? undefined : parsedValue
}

function handleProjectsMutationError(
  actionName: string,
  error: unknown,
): ProjectsMutationState {
  if (error instanceof ProjectsApiError) {
    return {
      status: "error",
      errorKey: mapProjectsApiError(error.status),
    }
  }

  console.error(`Failed to ${actionName}.`, error)

  return {
    status: "error",
    errorKey: "generic",
  }
}

function mapProjectsApiError(status: number) {
  switch (status) {
    case 400:
      return "validation"
    case 404:
      return "notFound"
    case 409:
      return "conflict"
    default:
      return "generic"
  }
}
