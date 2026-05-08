import { useTranslations } from "next-intl"
import { Calendar, MoreHorizontal, Plus, User2 } from "lucide-react"
import { Link } from "@/i18n/routing"
import {
  ProjectStatusIcon,
  projectStatusLabel,
  PriorityIcon,
  priorityLabel,
  IntegrationIcon,
  integrationLabel,
} from "@/components/status-icons"
import type { Project } from "@/lib/data"
import { cn } from "@/lib/utils"

/**
 * The "Properties + Resources" block from a Linear project page.
 * Each item is rendered as a small chip-like button.
 */
export function ProjectProperties({
  project,
  projectSlug,
}: {
  project: Project
  projectSlug: string
}) {
  const tS = useTranslations("statusIcons")
  const tPP = useTranslations("projectProperties")
  return (
    <div className="space-y-3">
      {/* Properties row */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="w-24 shrink-0 text-muted-foreground">{tPP("properties")}</span>
        <PropertyChip>
          <ProjectStatusIcon status={project.status} />
          <span>{projectStatusLabel(project.status, tS)}</span>
        </PropertyChip>
        <PropertyChip>
          <PriorityIcon priority={project.priority} />
          <span>{priorityLabel(project.priority, tS)}</span>
        </PropertyChip>
        <PropertyChip>
          <span
            aria-hidden
            className="grid size-4 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[9px] font-semibold text-white"
          >
            {project.lead.initials}
          </span>
          <span>{project.lead.name.split(" ")[0]}</span>
        </PropertyChip>
        <PropertyChip>
          <Calendar className="size-3.5 text-muted-foreground" aria-hidden />
          <span>{project.targetDate ?? tPP("targetDate")}</span>
        </PropertyChip>
        <PropertyChip>
          <span
            aria-hidden
            className="grid size-4 place-items-center rounded bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[9px] font-semibold text-white"
          >
            T
          </span>
          <span>Tarcio</span>
        </PropertyChip>
        <button
          type="button"
          aria-label={tPP("moreProperties")}
          className="grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <MoreHorizontal className="size-3.5" />
        </button>
      </div>

      {/* Resources row */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="w-24 shrink-0 text-muted-foreground">{tPP("resources")}</span>
        {project.integrations.map((source) => (
          <PropertyChip key={source}>
            <IntegrationIcon source={source} />
            <span>{integrationLabel(source, tS)}</span>
          </PropertyChip>
        ))}
        <Link
          href={`/projects/${projectSlug}/documentation`}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Plus className="size-3.5" aria-hidden />
          <span>{tPP("addDocument")}</span>
        </Link>
      </div>
    </div>
  )
}

function PropertyChip({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-foreground transition-colors hover:bg-accent",
        className,
      )}
    >
      {children}
    </button>
  )
}

/* exported in case other tabs need a single contact-like chip */
export function LeadChip({ project }: { project: Project }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <User2 className="size-3.5" aria-hidden />
      <span className="text-foreground">{project.lead.name}</span>
    </span>
  )
}
