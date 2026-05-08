import { Calendar, CircleAlert, Rocket, Users } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { HealthIcon, healthLabel } from "@/components/status-icons"
import { Progress } from "@/components/ui/progress"
import type { InitiativeSummaryViewModel } from "@/lib/initiatives-mappers"

export function InitiativesTable({
  initiatives,
}: {
  initiatives: InitiativeSummaryViewModel[]
}) {
  const t = useTranslations("initiatives")
  const tS = useTranslations("statusIcons")

  return (
    <div className="w-full">
      <div className="grid grid-cols-[minmax(240px,2fr)_minmax(140px,1fr)_minmax(150px,1fr)_96px_110px_96px_minmax(140px,0.9fr)] items-center gap-3 border-b border-border px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <span>{t("colName")}</span>
        <span>{t("colHealth")}</span>
        <span>{t("colOwner")}</span>
        <span>{t("colContributors")}</span>
        <span>{t("colTargetDate")}</span>
        <span>{t("colBlockers")}</span>
        <span>{t("colProgress")}</span>
      </div>

      <ul role="list" className="divide-y divide-border">
        {initiatives.map((initiative) => (
          <li key={initiative.id}>
            <Link
              href={`/initiatives/${initiative.slug}`}
              className="grid grid-cols-[minmax(240px,2fr)_minmax(140px,1fr)_minmax(150px,1fr)_96px_110px_96px_minmax(140px,0.9fr)] items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/40"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Rocket className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate font-medium text-foreground">
                    {initiative.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {initiative.summary}
                  </span>
                </span>
              </span>

              <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                <HealthIcon health={initiative.health} />
                <span className="truncate text-foreground">
                  {healthLabel(initiative.health, tS)}
                </span>
              </span>

              <span className="flex items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden
                  className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white"
                  title={initiative.owner.name}
                >
                  {initiative.owner.initials}
                </span>
                <span className="truncate text-foreground">{initiative.owner.name}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-foreground">
                <Users className="size-3.5 text-muted-foreground" aria-hidden />
                <span>{initiative.contributorsCount}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="size-3.5" aria-hidden />
                <span className="truncate">{initiative.targetDate}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <CircleAlert className="size-3.5 text-warning" aria-hidden />
                <span>{initiative.blockers}</span>
              </span>

              <span className="flex items-center gap-2">
                <Progress value={initiative.progress} className="h-1.5 flex-1" />
                <span className="w-9 text-right tabular-nums text-xs text-muted-foreground">
                  {initiative.progress}%
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
