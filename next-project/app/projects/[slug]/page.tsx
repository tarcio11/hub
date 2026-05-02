import { notFound } from "next/navigation"
import { Box, Plus } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { ProjectProperties } from "@/components/project-properties"
import { LatestUpdate } from "@/components/latest-update"
import { getProjectBySlug } from "@/lib/data"

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()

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
        <ProjectProperties project={project} />
      </div>

      {/* Latest update */}
      <div className="mt-8">
        <LatestUpdate project={project} />
      </div>

      {/* Description */}
      <section aria-labelledby="description-title" className="mt-10 space-y-3">
        <h2 id="description-title" className="text-sm font-medium text-muted-foreground">
          Description
        </h2>
        <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
          {project.description}
        </p>
      </section>

      {/* Progress / Milestones */}
      <section aria-labelledby="progress-title" className="mt-10 space-y-3">
        <h2 id="progress-title" className="text-sm font-medium text-muted-foreground">
          Progress
        </h2>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">{project.progress}% complete</span>
            <span className="tabular-nums text-muted-foreground">
              {project.issuesCount} issues · {project.documents.length} docs
            </span>
          </div>
          <Progress value={project.progress} className="mt-3 h-1.5" />
        </div>

        <button
          type="button"
          className="mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Plus className="size-3.5" aria-hidden />
          <span>Milestone</span>
        </button>
      </section>
    </div>
  )
}
