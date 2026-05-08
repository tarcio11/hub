import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Box } from "lucide-react"
import { CreateProjectMilestoneDialog } from "@/components/projects/create-project-milestone-dialog"
import { Progress } from "@/components/ui/progress"
import { ProjectProperties } from "@/components/project-properties"
import { LatestUpdate } from "@/components/latest-update"
import { getProjectDetail } from "@/lib/projects-api"
import { mapProjectDetailToViewModel } from "@/lib/projects-mappers"

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [detail, t] = await Promise.all([
    getProjectDetail(slug),
    getTranslations("projectOverview"),
  ])
  if (!detail) notFound()

  const { project } = mapProjectDetailToViewModel(detail)

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-12 pb-24">
      {/* Title block */}
      <div className="space-y-3">
        <span
          aria-hidden
          className="grid size-12 place-items-center rounded-md border border-border bg-card"
        >
          <Box className="size-6 text-muted-foreground" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-pretty">
          {project.name}
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">{project.summary}</p>
      </div>

      {/* Properties + resources */}
      <div className="mt-8">
        <ProjectProperties project={project} projectSlug={project.slug} />
      </div>

      {/* Latest update */}
      <div className="mt-8">
        <LatestUpdate project={project} projectSlug={project.slug} />
      </div>

      {/* Description */}
      <section aria-labelledby="description-title" className="mt-10 space-y-3">
        <h2 id="description-title" className="text-sm font-medium text-muted-foreground">
          {t("description")}
        </h2>
        <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
          {project.description}
        </p>
      </section>

      {/* Progress / Milestones */}
      <section aria-labelledby="progress-title" className="mt-10 space-y-3">
        <h2 id="progress-title" className="text-sm font-medium text-muted-foreground">
          {t("progress")}
        </h2>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">{project.progress}{t("complete")}</span>
            <span className="tabular-nums text-muted-foreground">
              {project.issuesCount} {t("issues")} · {project.documents.length} {t("docs")}
            </span>
          </div>
          <Progress value={project.progress} className="mt-3 h-1.5" />
        </div>

        <div className="space-y-3">
          {detail.milestones.length > 0 ? (
            <ul className="space-y-2">
              {detail.milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">{milestone.title}</span>
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">
                      {t(`milestoneStatus.${milestone.status}`)}
                    </span>
                  </div>
                  {milestone.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {milestone.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t("milestonesEmpty")}</p>
          )}

          <CreateProjectMilestoneDialog slug={project.slug} />
        </div>
      </section>
    </div>
  )
}
