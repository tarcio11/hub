import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import type {
  ArchitectureNote,
  DocumentRef,
  HealthStatus,
  Integration,
  LatestUpdate,
  Priority,
  Project,
  ProjectStatus,
  RepoRef,
} from "./data"
import type {
  ProjectDetailApiResponse,
  ProjectDocumentApiResponse,
  ProjectSummaryApiResponse,
} from "./projects-api"

export interface ProjectsTableRow {
  id: string
  slug: string
  name: string
  health: HealthStatus
  priority: Priority
  lead: {
    name: string
    initials: string
    email: string
  }
  targetDate: string | null
  documentsCount: number
  progress: number
  latestUpdateDate: Date
}

export interface ProjectDetailViewModel {
  createdAt: Date
  markdownContent: string | null
  project: Project
}

export function mapProjectSummaryToProjectsTableRow(
  summary: ProjectSummaryApiResponse,
): ProjectsTableRow {
  return {
    id: summary.id,
    slug: summary.slug,
    name: summary.name,
    health: summary.health as HealthStatus,
    priority: summary.priority as Priority,
    lead: summary.lead,
    targetDate: formatTargetDate(summary.targetDate),
    documentsCount: summary.documentsCount,
    progress: summary.progress,
    latestUpdateDate: summary.latestActivity
      ? new Date(summary.latestActivity.occurredAt)
      : new Date(),
  }
}

export function mapProjectDetailToViewModel(
  detail: ProjectDetailApiResponse,
): ProjectDetailViewModel {
  const markdownDocument =
    detail.documents.find(
      (document) => document.kind === "markdown" && document.content,
    ) ?? null

  return {
    createdAt: new Date(detail.createdAt),
    markdownContent: markdownDocument?.content ?? null,
    project: {
      id: detail.id,
      slug: detail.slug,
      name: detail.name,
      summary: detail.summary,
      description: detail.description,
      health: detail.health as HealthStatus,
      priority: detail.priority as Priority,
      status: detail.status as ProjectStatus,
      progress: detail.progress,
      lead: {
        name: detail.lead.name,
        initials: detail.lead.initials,
        email: detail.lead.email,
      },
      targetDate: formatTargetDate(detail.targetDate),
      issuesCount: detail.issuesCount,
      integrations: detail.integrations as Integration[],
      latestUpdate: mapLatestUpdate(detail),
      documents: detail.documents
        .filter((document) => document.kind !== "markdown")
        .map(mapDocument),
      repos: detail.repositories.map(mapRepository),
      architecture: detail.architectureNotes.map(mapArchitectureNote),
    },
  }
}

function mapLatestUpdate(detail: ProjectDetailApiResponse): LatestUpdate {
  const latestActivity = detail.latestActivity
  const latestActivityEntry = detail.activityEntries[0]

  return {
    health: (
      latestActivity?.health ??
      latestActivityEntry?.healthSnapshot ??
      detail.health
    ) as HealthStatus,
    author:
      latestActivity?.authorName ??
      latestActivityEntry?.authorName ??
      detail.lead.name,
    authorEmail:
      latestActivity?.authorEmail ??
      latestActivityEntry?.authorEmail ??
      detail.lead.email,
    date: new Date(
      latestActivity?.occurredAt ??
        latestActivityEntry?.occurredAt ??
        detail.createdAt,
    ),
    body:
      latestActivityEntry?.body ??
      `${detail.name} synced successfully from the backend.`,
  }
}

function mapDocument(document: ProjectDocumentApiResponse): DocumentRef {
  return {
    id: document.id,
    title: document.title,
    source: document.source as Integration,
    url: document.url ?? "#",
    updatedAt: formatRelativeLabel(document.sourceUpdatedAt),
    author: document.author ?? undefined,
  }
}

function mapRepository(
  repository: ProjectDetailApiResponse["repositories"][number],
): RepoRef {
  return {
    id: repository.id,
    org: repository.org,
    name: repository.name,
    description: repository.description,
    stars: repository.stars,
    openPRs: repository.openPrs,
    defaultBranch: repository.defaultBranch,
    url: repository.url,
  }
}

function mapArchitectureNote(
  note: ProjectDetailApiResponse["architectureNotes"][number],
): ArchitectureNote {
  return {
    id: note.id,
    title: note.title,
    summary: note.summary,
    source: note.source as Integration,
    updatedAt: formatRelativeLabel(note.sourceUpdatedAt),
  }
}

function formatTargetDate(targetDate: string | null) {
  if (!targetDate) {
    return null
  }

  const [year, month, day] = targetDate.split("-")

  if (!year || !month || !day) {
    return targetDate
  }

  return `${day}/${month}`
}

function formatRelativeLabel(value: string | null) {
  if (!value) {
    return "—"
  }

  const targetDate = new Date(value)

  if (Number.isNaN(targetDate.getTime())) {
    return value
  }

  return formatDistanceToNow(targetDate, {
    addSuffix: true,
    locale: ptBR,
  })
}
