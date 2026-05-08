import "server-only"

import { cache } from "react"
import type { HealthStatus, DocumentRef } from "./data"

export interface InitiativePersonApiResponse {
  name: string
  initials: string
  email: string
}

export interface InitiativeRelatedProjectApiResponse {
  slug: string
  name: string
  summary: string
  lead: InitiativePersonApiResponse
  targetDate: string | null
  progress: number
}

export interface InitiativeSummaryApiResponse {
  id: string
  slug: string
  name: string
  summary: string
  health: HealthStatus
  progress: number
  owner: InitiativePersonApiResponse
  targetDate: string | null
  blockers: number
  contributorsCount: number
  relatedProject: InitiativeRelatedProjectApiResponse
}

export interface InitiativeTaskApiResponse {
  id: string
  title: string
  summary: string
  status: "planned" | "in-progress" | "completed" | "blocked"
  assignee: InitiativePersonApiResponse
  contributors: InitiativePersonApiResponse[]
  dueDate: string | null
  blockers: string[]
}

export interface InitiativeDocumentationReferenceApiResponse {
  id: string
  title: string
  source: DocumentRef["source"]
  url: string
  updatedAt: string
  author: string | null
}

export interface InitiativeDocumentationApiResponse {
  markdownContent: string | null
  references: InitiativeDocumentationReferenceApiResponse[]
}

export interface InitiativeDetailApiResponse {
  id: string
  slug: string
  name: string
  summary: string
  description: string
  health: HealthStatus
  progress: number
  ownerProfile: InitiativePersonApiResponse
  contributors: InitiativePersonApiResponse[]
  targetDate: string | null
  blockers: number
  tasks: InitiativeTaskApiResponse[]
  documentation: InitiativeDocumentationApiResponse
  relatedProject: InitiativeRelatedProjectApiResponse
}

interface InitiativesApiRequestOptions {
  allowNotFound?: boolean
}

export class InitiativesApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details: unknown,
  ) {
    super(message)
    this.name = "InitiativesApiError"
  }
}

function getInitiativesApiBaseUrl() {
  return process.env.PROJECTS_API_BASE_URL ?? "http://127.0.0.1:3000/api/v1"
}

async function requestInitiativesApi<T>(
  pathname: string,
  init?: RequestInit,
  options?: InitiativesApiRequestOptions,
): Promise<{ data: T | null; status: number }> {
  const response = await fetch(
    `${getInitiativesApiBaseUrl()}${pathname}`,
    buildInitiativesApiRequest(init),
  )

  if (options?.allowNotFound && response.status === 404) {
    return { data: null, status: 404 }
  }

  if (!response.ok) {
    throw await buildInitiativesApiError(response)
  }

  if (response.status === 204) {
    return { data: null, status: response.status }
  }

  return {
    data: (await response.json()) as T,
    status: response.status,
  }
}

export async function getInitiativeSummaries() {
  const response = await requestInitiativesApi<InitiativeSummaryApiResponse[]>(
    "/initiatives",
  )

  if (!response.data) {
    throw new Error("Initiatives list endpoint returned no data")
  }

  return response.data
}

async function getInitiativeDetailUncached(slug: string) {
  const response = await requestInitiativesApi<InitiativeDetailApiResponse>(
    `/initiatives/${encodeURIComponent(slug)}`,
    undefined,
    { allowNotFound: true },
  )

  return response.data
}

export const getInitiativeDetail = cache(getInitiativeDetailUncached)

function buildInitiativesApiRequest(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers)

  return {
    cache: "no-store",
    ...init,
    headers,
  }
}

async function buildInitiativesApiError(response: Response) {
  const details = await readInitiativesApiErrorBody(response)
  const message =
    getInitiativesApiErrorMessage(details) ??
    `Initiatives API request failed with status ${response.status}`

  return new InitiativesApiError(message, response.status, details)
}

async function readInitiativesApiErrorBody(response: Response) {
  const contentType = response.headers.get("content-type") ?? ""

  if (contentType.includes("application/json")) {
    return response.json()
  }

  const text = await response.text()
  return text ? { message: text } : null
}

function getInitiativesApiErrorMessage(details: unknown) {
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
