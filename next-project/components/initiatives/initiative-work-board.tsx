import { Activity, CircleAlert, ListTodo, User2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { Progress } from "@/components/ui/progress"
import type { InitiativeDetailViewModel } from "@/lib/initiatives-mappers"

export function InitiativeWorkBoard({
  initiative,
}: {
  initiative: InitiativeDetailViewModel["initiative"]
}) {
  const t = useTranslations("initiativeWork")

  return (
    <section aria-labelledby="initiative-work-board" className="space-y-4">
      <div>
        <h1
          id="initiative-work-board"
          className="text-base font-semibold tracking-tight text-foreground"
        >
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("subtitle", { initiative: initiative.name })}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">{t("progressTitle")}</p>
              <p className="text-sm text-muted-foreground">
                {t("progressSubtitle", {
                  completed: initiative.progressSummary.completedCount,
                  total: initiative.progressSummary.totalCount,
                })}
              </p>
            </div>
            <span className="text-2xl font-semibold tracking-tight text-foreground">
              {initiative.progress}%
            </span>
          </div>

          <Progress value={initiative.progress} className="mt-4 h-2" />

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatusCard
              icon={<ListTodo className="size-4 text-muted-foreground" aria-hidden />}
              label={t("totalTasks")}
              value={initiative.progressSummary.totalCount}
            />
            <StatusCard
              icon={<Activity className="size-4 text-success" aria-hidden />}
              label={t("completedTasks")}
              value={initiative.progressSummary.completedCount}
            />
            <StatusCard
              icon={<User2 className="size-4 text-warning" aria-hidden />}
              label={t("inProgressTasks")}
              value={initiative.progressSummary.inProgressCount}
            />
            <StatusCard
              icon={<CircleAlert className="size-4 text-destructive" aria-hidden />}
              label={t("blockedTasks")}
              value={initiative.progressSummary.blockedCount}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <div>
            <p className="text-sm font-medium text-foreground">{t("workloadTitle")}</p>
            <p className="text-sm text-muted-foreground">{t("workloadSubtitle")}</p>
          </div>

          <WorkloadRow
            initials={initiative.owner.initials}
            label={t("ownerLabel")}
            name={initiative.owner.name}
            value={initiative.tasks.filter((task) => task.assignee.email === initiative.owner.email).length}
            suffix={t("assignedTasks")}
          />

          {initiative.contributors.map((contributor) => (
            <WorkloadRow
              key={contributor.email}
              initials={contributor.initials}
              label={t("contributorLabel")}
              name={contributor.name}
              value={
                initiative.tasks.filter((task) =>
                  task.contributors.some((taskContributor) => taskContributor.email === contributor.email),
                ).length
              }
              suffix={t("supportingTasks")}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function StatusCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <div className="flex items-center justify-between gap-3">
        <span>{icon}</span>
        <span className="text-xl font-semibold tracking-tight text-foreground">{value}</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

function WorkloadRow({
  initials,
  label,
  name,
  value,
  suffix,
}: {
  initials: string
  label: string
  name: string
  value: number
  suffix: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
        </div>
      </div>
      <p className="shrink-0 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{value}</span> {suffix}
      </p>
    </div>
  )
}
