import "server-only"

import { cache } from "react"

export interface ProjectLeadApiResponse {
  name: string
  initials: string
  email: string
}

export interface ProjectLatestActivityApiResponse {
  health: string | null
  authorName: string
  authorEmail: string
  occurredAt: string
}

export interface ProjectSummaryApiResponse {
  id: string
  slug: string
  name: string
  summary: string
  health: string
  priority: string
  progress: number
  targetDate: string | null
  documentsCount: number
  lead: ProjectLeadApiResponse
  latestActivity: ProjectLatestActivityApiResponse | null
}

export interface ProjectActivityReactionApiResponse {
  id: string
  emoji: string
  authorName: string
  authorEmail: string
  createdAt: string
}

export interface ProjectActivityCommentApiResponse {
  id: string
  body: string
  authorName: string
  authorEmail: string
  createdAt: string
  updatedAt: string
}

export interface ProjectActivityEntryApiResponse {
  id: string
  kind: string
  body: string
  healthSnapshot: string | null
  authorName: string
  authorEmail: string
  occurredAt: string
  comments: ProjectActivityCommentApiResponse[]
  reactions: ProjectActivityReactionApiResponse[]
}

export interface ProjectDocumentApiResponse {
  id: string
  title: string
  kind: "reference" | "markdown" | "upload"
  source: "google-drive" | "github" | "kanbanize" | "local"
  url: string | null
  content: string | null
  author: string | null
  sourceUpdatedAt: string | null
}

export interface ProjectRepositoryApiResponse {
  id: string
  org: string
  name: string
  description: string
  stars: number
  openPrs: number
  defaultBranch: string
  url: string
  lastSyncedAt: string | null
}

export interface ProjectArchitectureNoteApiResponse {
  id: string
  title: string
  summary: string
  source: "google-drive" | "github" | "kanbanize" | "local"
  sourceUpdatedAt: string | null
}

export interface ProjectMilestoneApiResponse {
  id: string
  title: string
  description: string | null
  status: string
  dueDate: string | null
  completedAt: string | null
  position: number
}

export interface ProjectDetailApiResponse {
  id: string
  createdAt: string
  slug: string
  name: string
  summary: string
  description: string
  health: string
  priority: string
  status: string
  progress: number
  targetDate: string | null
  issuesCount: number
  integrations: Array<"google-drive" | "github" | "kanbanize" | "local">
  lead: ProjectLeadApiResponse
  latestActivity: ProjectLatestActivityApiResponse | null
  activityEntries: ProjectActivityEntryApiResponse[]
  documents: ProjectDocumentApiResponse[]
  repositories: ProjectRepositoryApiResponse[]
  architectureNotes: ProjectArchitectureNoteApiResponse[]
  milestones: ProjectMilestoneApiResponse[]
}

interface ProjectsApiRequestOptions {
  allowNotFound?: boolean
}

export class ProjectsApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details: unknown,
  ) {
    super(message)
    this.name = "ProjectsApiError"
  }
}

function getProjectsApiBaseUrl() {
  return process.env.PROJECTS_API_BASE_URL ?? "http://127.0.0.1:3000/api/v1"
}

async function requestProjectsApi<T>(
  pathname: string,
  init?: RequestInit,
  options?: ProjectsApiRequestOptions,
): Promise<{ data: T | null; status: number }> {
  const response = await fetch(
    `${getProjectsApiBaseUrl()}${pathname}`,
    buildProjectsApiRequest(init),
  )

  if (options?.allowNotFound && response.status === 404) {
    return { data: null, status: 404 }
  }

  if (!response.ok) {
    throw await buildProjectsApiError(response)
  }

  if (response.status === 204) {
    return { data: null, status: response.status }
  }

  return {
    data: (await response.json()) as T,
    status: response.status,
  }
}

export async function getProjectSummaries() {
  const response = await requestProjectsApi<ProjectSummaryApiResponse[]>(
    "/projects",
  )

  if (!response.data) {
    throw new Error("Projects list endpoint returned no data")
  }

  return response.data
}

async function getProjectDetailUncached(slug: string) {
  const response = await requestProjectsApi<ProjectDetailApiResponse>(
    `/projects/${encodeURIComponent(slug)}`,
    undefined,
    { allowNotFound: true },
  )

  return response.data
}

export const getProjectDetail = cache(getProjectDetailUncached)

export async function postProjectsApiJson<TResponse>(
  pathname: string,
  payload: unknown,
) {
  const response = await requestProjectsApi<TResponse>(pathname, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  return response.data
}

export async function postProjectsApiFormData<TResponse>(
  pathname: string,
  formData: FormData,
) {
  const response = await requestProjectsApi<TResponse>(pathname, {
    method: "POST",
    body: formData,
  })

  return response.data
}

function buildProjectsApiRequest(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers)

  return {
    cache: "no-store",
    ...init,
    headers,
  }
}

async function buildProjectsApiError(response: Response) {
  const details = await readProjectsApiErrorBody(response)
  const message =
    getProjectsApiErrorMessage(details) ??
    `Projects API request failed with status ${response.status}`

  return new ProjectsApiError(message, response.status, details)
}

async function readProjectsApiErrorBody(response: Response) {
  const contentType = response.headers.get("content-type") ?? ""

  if (contentType.includes("application/json")) {
    return response.json()
  }

  const text = await response.text()
  return text ? { message: text } : null
}

function getProjectsApiErrorMessage(details: unknown) {
  if (
    details &&
    typeof details === "object" &&
    "message" in details &&
    typeof details.message === "string"
  ) {
    return details.message
  }

  return null
}
