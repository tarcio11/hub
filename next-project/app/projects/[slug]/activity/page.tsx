import { notFound } from "next/navigation"
import { MessageSquare, SmilePlus, Box, Paperclip } from "lucide-react"
import { HealthIcon, healthColorClass, healthLabel } from "@/components/status-icons"
import { getProjectBySlug } from "@/lib/data"
import { cn } from "@/lib/utils"

export default async function ProjectActivityPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-24 space-y-8">
      {/* Comment composer */}
      <section aria-label="New comment" className="rounded-lg border border-border bg-card">
        <div className="flex items-center gap-1 border-b border-border px-3 py-2 text-xs">
          <button
            type="button"
            className="rounded-md bg-accent px-2 py-1 font-medium text-foreground"
          >
            Comment
          </button>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            Update
          </button>
        </div>
        <div className="px-4 py-6 text-sm text-muted-foreground">Leave a comment…</div>
        <div className="flex items-center justify-between border-t border-border px-3 py-2">
          <button
            type="button"
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="Attach file"
          >
            <Paperclip className="size-4" />
          </button>
          <button
            type="button"
            className="rounded-md bg-foreground px-3 py-1 text-xs font-medium text-background hover:opacity-90"
          >
            Comment
          </button>
        </div>
      </section>

      {/* Latest update entry */}
      <article className="rounded-lg border border-border bg-card">
        <header className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 font-medium",
              healthColorClass(project.latestUpdate.health),
            )}
          >
            <HealthIcon health={project.latestUpdate.health} />
            <span>{healthLabel(project.latestUpdate.health)}</span>
          </span>
          <span
            aria-hidden
            className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-cyan-600 text-[10px] font-semibold text-black"
          >
            {project.latestUpdate.author.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate text-muted-foreground">{project.latestUpdate.authorEmail}</span>
          <span aria-hidden className="text-muted-foreground/60">
            ·
          </span>
          <span className="text-muted-foreground">{project.latestUpdate.timeAgo}</span>
        </header>
        <div className="px-4 py-3">
          <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
            {project.latestUpdate.body}
          </p>
          <div className="mt-3 flex items-center gap-1 text-muted-foreground">
            <button
              aria-label="Comment"
              className="grid size-7 place-items-center rounded-md hover:bg-accent hover:text-foreground"
            >
              <MessageSquare className="size-4" />
            </button>
            <button
              aria-label="React"
              className="grid size-7 place-items-center rounded-md hover:bg-accent hover:text-foreground"
            >
              <SmilePlus className="size-4" />
            </button>
          </div>
        </div>
      </article>

      {/* Project creation log */}
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Box className="size-4" aria-hidden />
        <span>{project.lead.email} created the project · Apr 30</span>
      </p>
    </div>
  )
}
