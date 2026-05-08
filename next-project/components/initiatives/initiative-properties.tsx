import { Calendar, CircleAlert, Rocket, User2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { HealthIcon, healthLabel } from "@/components/status-icons"
import { Progress } from "@/components/ui/progress"
import type { InitiativeDetailViewModel } from "@/lib/initiatives-mappers"
import { cn } from "@/lib/utils"

export function InitiativeProperties({
  initiative,
}: {
  initiative: InitiativeDetailViewModel["initiative"]
}) {
  const t = useTranslations("initiativeOverview")
  const tS = useTranslations("statusIcons")

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{t("properties")}</p>
        <div className="flex flex-wrap gap-2">
          <PropertyChip>
            <HealthIcon health={initiative.health} />
            <span>{healthLabel(initiative.health, tS)}</span>
          </PropertyChip>
          <PropertyChip>
            <AvatarBadge initials={initiative.owner.initials} />
            <span>{t("ownerValue", { name: initiative.owner.name })}</span>
          </PropertyChip>
          <PropertyChip>
            <Calendar className="size-3.5 text-muted-foreground" aria-hidden />
            <span>{t("deadlineValue", { date: initiative.targetDate ?? t("noDeadline") })}</span>
          </PropertyChip>
          <PropertyChip>
            <CircleAlert className="size-3.5 text-warning" aria-hidden />
            <span>{t("blockersValue", { count: initiative.blockers })}</span>
          </PropertyChip>
          <PropertyChip className="min-w-[180px]">
            <Rocket className="size-3.5 text-muted-foreground" aria-hidden />
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Progress value={initiative.progress} className="h-1.5 flex-1" />
              <span className="w-10 text-right text-xs text-muted-foreground">
                {initiative.progress}%
              </span>
            </div>
          </PropertyChip>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{t("contributors")}</p>
        <div className="flex flex-wrap gap-2">
          {initiative.contributors.length > 0 ? (
            initiative.contributors.map((contributor) => (
              <PropertyChip key={contributor.email}>
                <AvatarBadge initials={contributor.initials} />
                <span>{contributor.name}</span>
              </PropertyChip>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">{t("contributorsEmpty")}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{t("delivery")}</p>
        <div className="flex flex-wrap gap-2">
          <PropertyChip>
            <User2 className="size-3.5 text-muted-foreground" aria-hidden />
            <span>{t("taskCountValue", { count: initiative.progressSummary.totalCount })}</span>
          </PropertyChip>
          <PropertyChip>
            <span className="text-success">{initiative.progressSummary.completedCount}</span>
            <span>{t("completedTasks")}</span>
          </PropertyChip>
          <PropertyChip>
            <span className="text-warning">{initiative.progressSummary.inProgressCount}</span>
            <span>{t("inProgressTasks")}</span>
          </PropertyChip>
        </div>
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
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground",
        className,
      )}
    >
      {children}
    </div>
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
