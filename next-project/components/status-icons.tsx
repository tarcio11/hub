import type { HealthStatus, Priority, ProjectStatus, Integration } from "@/lib/data"
import { cn } from "@/lib/utils"
import {
  Circle,
  CircleDashed,
  CircleDot,
  CircleCheck,
  CircleX,
  CircleAlert,
  Minus,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  Activity,
  FileText,
  Github,
  HardDrive,
  KanbanSquare,
} from "lucide-react"

/* ------------------------------------------------------------------ */
/* Project status (Backlog / In progress / Completed)                  */
/* ------------------------------------------------------------------ */

export function ProjectStatusIcon({
  status,
  className,
}: {
  status: ProjectStatus
  className?: string
}) {
  const base = cn("size-3.5 shrink-0", className)
  switch (status) {
    case "backlog":
      return <CircleDashed className={cn(base, "text-muted-foreground")} aria-hidden />
    case "planned":
      return <Circle className={cn(base, "text-muted-foreground")} aria-hidden />
    case "in-progress":
      return <CircleDot className={cn(base, "text-warning")} aria-hidden />
    case "completed":
      return <CircleCheck className={cn(base, "text-success")} aria-hidden />
    case "cancelled":
      return <CircleX className={cn(base, "text-muted-foreground")} aria-hidden />
  }
}

export function projectStatusLabel(status: ProjectStatus) {
  switch (status) {
    case "backlog":
      return "Backlog"
    case "planned":
      return "Planned"
    case "in-progress":
      return "In progress"
    case "completed":
      return "Completed"
    case "cancelled":
      return "Cancelled"
  }
}

/* ------------------------------------------------------------------ */
/* Health (Latest update)                                              */
/* ------------------------------------------------------------------ */

export function HealthIcon({
  health,
  className,
}: {
  health: HealthStatus
  className?: string
}) {
  const base = cn("size-3.5 shrink-0", className)
  switch (health) {
    case "on-track":
      return <Activity className={cn(base, "text-success")} aria-hidden />
    case "at-risk":
      return <CircleAlert className={cn(base, "text-warning")} aria-hidden />
    case "off-track":
      return <CircleAlert className={cn(base, "text-destructive")} aria-hidden />
    case "no-update":
      return <Minus className={cn(base, "text-muted-foreground")} aria-hidden />
  }
}

export function healthLabel(health: HealthStatus) {
  switch (health) {
    case "on-track":
      return "On track"
    case "at-risk":
      return "At risk"
    case "off-track":
      return "Off track"
    case "no-update":
      return "No update"
  }
}

export function healthColorClass(health: HealthStatus) {
  switch (health) {
    case "on-track":
      return "text-success"
    case "at-risk":
      return "text-warning"
    case "off-track":
      return "text-destructive"
    case "no-update":
      return "text-muted-foreground"
  }
}

/* ------------------------------------------------------------------ */
/* Priority                                                            */
/* ------------------------------------------------------------------ */

export function PriorityIcon({
  priority,
  className,
}: {
  priority: Priority
  className?: string
}) {
  const base = cn("size-3.5 shrink-0", className)
  switch (priority) {
    case "no-priority":
      return <Minus className={cn(base, "text-muted-foreground")} aria-hidden />
    case "low":
      return <ArrowDown className={cn(base, "text-muted-foreground")} aria-hidden />
    case "medium":
      return <Minus className={cn(base, "text-warning")} aria-hidden />
    case "high":
      return <ArrowUp className={cn(base, "text-warning")} aria-hidden />
    case "urgent":
      return <ChevronsUp className={cn(base, "text-destructive")} aria-hidden />
  }
}

export function priorityLabel(priority: Priority) {
  switch (priority) {
    case "no-priority":
      return "No priority"
    case "low":
      return "Low"
    case "medium":
      return "Medium"
    case "high":
      return "High"
    case "urgent":
      return "Urgent"
  }
}

/* ------------------------------------------------------------------ */
/* Integration source                                                  */
/* ------------------------------------------------------------------ */

export function IntegrationIcon({
  source,
  className,
}: {
  source: Integration
  className?: string
}) {
  const base = cn("size-3.5 shrink-0", className)
  switch (source) {
    case "google-drive":
      return <HardDrive className={cn(base, "text-chart-3")} aria-hidden />
    case "github":
      return <Github className={cn(base, "text-foreground")} aria-hidden />
    case "kanbanize":
      return <KanbanSquare className={cn(base, "text-chart-1")} aria-hidden />
    case "local":
      return <FileText className={cn(base, "text-muted-foreground")} aria-hidden />
  }
}

export function integrationLabel(source: Integration) {
  switch (source) {
    case "google-drive":
      return "Google Drive"
    case "github":
      return "GitHub"
    case "kanbanize":
      return "Kanbanize"
    case "local":
      return "Local file"
  }
}
