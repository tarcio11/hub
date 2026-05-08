import { Box, Calendar, ArrowUpRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { InitiativeProperties } from "@/components/initiatives/initiative-properties"
import { Progress } from "@/components/ui/progress"
import type { InitiativeDetailViewModel } from "@/lib/initiatives-mappers"

export function InitiativeOverview({
  initiative,
}: {
  initiative: InitiativeDetailViewModel["initiative"]
}) {
  const t = useTranslations("initiativeOverview")

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 pt-12 pb-24">
      <div className="space-y-3">
        <span
          aria-hidden
          className="grid size-12 place-items-center rounded-md border border-border bg-card"
        >
          <Box className="size-6 text-muted-foreground" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-pretty">
          {initiative.name}
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">{initiative.summary}</p>
      </div>

      <InitiativeProperties initiative={initiative} />

      <section aria-labelledby="initiative-description" className="space-y-3">
        <h2
          id="initiative-description"
          className="text-sm font-medium text-muted-foreground"
        >
          {t("description")}
        </h2>
        <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
          {initiative.description}
        </p>
      </section>

      <section aria-labelledby="initiative-related-project" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2
              id="initiative-related-project"
              className="text-sm font-medium text-muted-foreground"
            >
              {t("relatedProject")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("relatedProjectSubtitle")}</p>
          </div>
          <Link
            href={`/projects/${initiative.relatedProject.slug}`}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <span>{t("openProject")}</span>
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <Link
          href={`/projects/${initiative.relatedProject.slug}`}
          className="block rounded-lg border border-border bg-card p-5 transition-colors hover:bg-accent/30"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Box className="size-4 text-muted-foreground" aria-hidden />
                <span className="font-medium text-foreground">
                  {initiative.relatedProject.name}
                </span>
              </div>
              <p className="text-sm text-muted-foreground text-pretty">
                {initiative.relatedProject.summary}
              </p>
            </div>
            <span className="rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground">
              {t("relatedProjectLead", { name: initiative.relatedProject.lead.name })}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden />
              <span>
                {t("deadlineValue", {
                  date: initiative.relatedProject.targetDate ?? t("noDeadline"),
                })}
              </span>
            </span>
            <span>{t("relatedProjectProgress")}</span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <Progress value={initiative.relatedProject.progress} className="h-1.5 flex-1" />
            <span className="w-10 text-right text-xs text-muted-foreground">
              {initiative.relatedProject.progress}%
            </span>
          </div>
        </Link>
      </section>
    </div>
  )
}
