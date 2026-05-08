import { Calendar, CircleAlert } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import type { InitiativeTaskViewModel } from "@/lib/initiatives-mappers"
import { cn } from "@/lib/utils"

export function InitiativeTaskList({ tasks }: { tasks: InitiativeTaskViewModel[] }) {
  const t = useTranslations("initiativeWork")

  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border">
        <Empty className="min-h-[280px] border-0">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CircleAlert className="size-5" />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  return (
    <section aria-labelledby="initiative-task-list" className="space-y-3">
      <div>
        <h2 id="initiative-task-list" className="text-sm font-medium text-muted-foreground">
          {t("taskListTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("taskListSubtitle")}</p>
      </div>

      <ul
        role="list"
        className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"
      >
        {tasks.map((task) => (
          <li key={task.id} className="px-4 py-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", statusClasses(task.status))}>
                    {t(`status.${task.status}`)}
                  </span>
                  <h3 className="font-medium text-foreground">{task.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground text-pretty">{task.summary}</p>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <AvatarBadge initials={task.assignee.initials} />
                    <span>{t("assigneeValue", { name: task.assignee.name })}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5" aria-hidden />
                    <span>{t("dueDateValue", { date: task.dueDate ?? t("noDueDate") })}</span>
                  </span>
                </div>
              </div>

              <div className="min-w-[240px] space-y-2 rounded-md border border-border bg-background p-3">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {t("contributorsLabel")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {task.contributors.map((contributor) => (
                    <span
                      key={contributor.email}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-sm text-foreground"
                    >
                      <AvatarBadge initials={contributor.initials} />
                      <span>{contributor.name}</span>
                    </span>
                  ))}
                </div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {t("blockersLabel")}
                </p>
                {task.blockers.length > 0 ? (
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {task.blockers.map((blocker) => (
                      <li key={blocker} className="flex gap-2">
                        <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
                        <span>{blocker}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("noBlockers")}</p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AvatarBadge({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden
      className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white"
    >
      {initials}
    </span>
  )
}

function statusClasses(status: InitiativeTaskViewModel["status"]) {
  switch (status) {
    case "completed":
      return "bg-success/15 text-success"
    case "in-progress":
      return "bg-warning/15 text-warning"
    case "blocked":
      return "bg-destructive/15 text-destructive"
    case "planned":
      return "bg-accent text-foreground"
  }
}
