import type { DocumentRef } from "./data"
import type {
  InitiativeDetailApiResponse,
  InitiativeDocumentationReferenceApiResponse,
  InitiativePersonApiResponse,
  InitiativeRelatedProjectApiResponse,
  InitiativeSummaryApiResponse,
  InitiativeTaskApiResponse,
} from "./initiatives-api"

export interface InitiativeSummaryViewModel {
  id: string
  slug: string
  name: string
  summary: string
  health: InitiativeSummaryApiResponse["health"]
  progress: number
  owner: InitiativePersonApiResponse
  targetDate: string | null
  blockers: number
  contributorsCount: number
  relatedProject: InitiativeRelatedProjectApiResponse
}

export interface InitiativeTaskViewModel extends InitiativeTaskApiResponse {
  isDone: boolean
}

export interface InitiativeProgressSummary {
  completedCount: number
  inProgressCount: number
  blockedCount: number
  plannedCount: number
  totalCount: number
}

export interface InitiativeDetailViewModel {
  markdownContent: string | null
  initiative: {
    id: string
    slug: string
    name: string
    summary: string
    description: string
    health: InitiativeDetailApiResponse["health"]
    progress: number
    owner: InitiativePersonApiResponse
    contributors: InitiativePersonApiResponse[]
    targetDate: string | null
    blockers: number
    tasks: InitiativeTaskViewModel[]
    progressSummary: InitiativeProgressSummary
    documentationRefs: DocumentRef[]
    relatedProject: InitiativeRelatedProjectApiResponse
  }
}

export function mapInitiativeSummaryToViewModel(
  summary: InitiativeSummaryApiResponse,
): InitiativeSummaryViewModel {
  return {
    id: summary.id,
    slug: summary.slug,
    name: summary.name,
    summary: summary.summary,
    health: summary.health,
    progress: summary.progress,
    owner: summary.owner,
    targetDate: summary.targetDate,
    blockers: summary.blockers,
    contributorsCount: summary.contributorsCount,
    relatedProject: summary.relatedProject,
  }
}

export function mapInitiativeDetailToViewModel(
  detail: InitiativeDetailApiResponse,
): InitiativeDetailViewModel {
  const tasks = detail.tasks.map((task) => ({
    ...task,
    isDone: task.status === "completed",
  }))
  const progressSummary = summarizeTasks(tasks)
  const progress = deriveProgress(tasks)

  return {
    markdownContent: detail.documentation.markdownContent,
    initiative: {
      id: detail.id,
      slug: detail.slug,
      name: detail.name,
      summary: detail.summary,
      description: detail.description,
      health: detail.health,
      progress,
      owner: detail.ownerProfile,
      contributors: detail.contributors,
      targetDate: detail.targetDate,
      blockers: detail.blockers,
      tasks,
      progressSummary,
      documentationRefs: detail.documentation.references.map(mapDocumentationRef),
      relatedProject: detail.relatedProject,
    },
  }
}

function summarizeTasks(tasks: InitiativeTaskApiResponse[]): InitiativeProgressSummary {
  return tasks.reduce<InitiativeProgressSummary>(
    (summary, task) => {
      summary.totalCount += 1
      switch (task.status) {
        case "completed":
          summary.completedCount += 1
          break
        case "in-progress":
          summary.inProgressCount += 1
          break
        case "blocked":
          summary.blockedCount += 1
          break
        case "planned":
          summary.plannedCount += 1
          break
      }
      return summary
    },
    {
      completedCount: 0,
      inProgressCount: 0,
      blockedCount: 0,
      plannedCount: 0,
      totalCount: 0,
    },
  )
}

function deriveProgress(tasks: InitiativeTaskApiResponse[]) {
  if (tasks.length === 0) {
    return 0
  }

  const completedCount = tasks.filter((task) => task.status === "completed").length
  return Math.round((completedCount / tasks.length) * 100)
}

function mapDocumentationRef(reference: InitiativeDocumentationReferenceApiResponse): DocumentRef {
  return {
    id: reference.id,
    title: reference.title,
    source: reference.source,
    url: reference.url,
    updatedAt: reference.updatedAt,
    author: reference.author ?? undefined,
  }
}
