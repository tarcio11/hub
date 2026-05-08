"use client";

import { Link } from "@/i18n/routing";
import { Box, Calendar, User2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  HealthIcon,
  healthLabel,
  PriorityIcon,
  priorityLabel,
  IntegrationIcon,
} from "@/components/status-icons";
import type { Integration } from "@/lib/data";
import type { ProjectsTableRow } from "@/lib/projects-mappers";

interface ProjectsTableProps {
  projects: ProjectsTableRow[];
}

export function ProjectsTable({ projects }: ProjectsTableProps) {
  const t = useTranslations("statusIcons");
  const tP = useTranslations("projects");
  return (
    <div className="w-full">
      {/* Header row */}
      <div className="grid grid-cols-[28px_minmax(220px,2fr)_minmax(140px,1fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(110px,0.7fr)_70px_minmax(140px,0.9fr)] items-center gap-2 border-b border-border px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span />
        <span>{tP("colName")}</span>
        <span>{tP("colHealth")}</span>
        <span>{tP("colPriority")}</span>
        <span>{tP("colLead")}</span>
        <span>{tP("colTargetDate")}</span>
        <span className="text-right">{tP("colDocs")}</span>
        <span>{tP("colStatus")}</span>
      </div>

      <ul role="list" className="divide-y divide-border">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={`/projects/${project.slug}`}
              className="grid grid-cols-[28px_minmax(220px,2fr)_minmax(140px,1fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(110px,0.7fr)_70px_minmax(140px,0.9fr)] items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-accent/40"
            >
              <span
                className="flex items-center"
                onClick={(e) => e.stopPropagation()}
              >
                <Checkbox
                  aria-label={`Select ${project.name}`}
                  className="size-3.5"
                />
              </span>

              {/* Name */}
              <span className="flex min-w-0 items-center gap-2">
                <Box
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                <span className="truncate font-medium text-foreground">
                  {project.name}
                </span>
              </span>

              {/* Health */}
              <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                <HealthIcon health={project.health} />
                <span className="truncate text-foreground">
                  {healthLabel(project.health, t)}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  ·{" "}
                   {formatDistanceToNow(project.latestUpdateDate, {
                     addSuffix: true,
                     locale: ptBR,
                   })}
                </span>
              </span>

              {/* Priority */}
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <PriorityIcon priority={project.priority} />
                <span className="truncate text-foreground">
                  {priorityLabel(project.priority, t)}
                </span>
              </span>

              {/* Lead */}
              <span className="flex items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden
                  className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white"
                  title={project.lead.name}
                >
                  {project.lead.initials}
                </span>
                <span className="truncate text-foreground">
                  {project.lead.name.split(" ")[0]}
                </span>
              </span>

              {/* Target date */}
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="size-3.5" aria-hidden />
                <span className="truncate">{project.targetDate ?? "—"}</span>
              </span>

              {/* Docs count */}
              <span className="text-right tabular-nums text-foreground">
                {project.documentsCount}
              </span>

              {/* Status (progress) */}
              <span className="flex items-center gap-2">
                <Progress value={project.progress} className="h-1.5 flex-1" />
                <span className="w-9 text-right tabular-nums text-xs text-muted-foreground">
                  {project.progress}%
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Tiny helper the page uses too */
export function IntegrationsRow({ project }: { project: { integrations: Integration[] } }) {
  return (
    <span className="flex items-center gap-1">
      {project.integrations.map((source) => (
        <span
          key={source}
          className="grid size-5 place-items-center rounded border border-border bg-card"
          title={source}
        >
          <IntegrationIcon source={source} className="size-3" />
        </span>
      ))}
    </span>
  );
}

/* Re-export to keep import surface tidy if you ever inline icons */
export { User2 };
