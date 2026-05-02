import { Plus, SlidersHorizontal, Filter, PanelRight, Layers } from "lucide-react"
import { PageHeader, HeaderIconButton } from "@/components/page-header"
import { ProjectsTable } from "@/components/projects-table"
import { projects } from "@/lib/data"

export default function ProjectsPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Projects" }]} />

      <div className="flex min-h-0 flex-1 flex-col">
        {/* Sub-header with title + create button */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">Projects</h1>
          <button
            type="button"
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="New project"
          >
            <Plus className="size-4" />
          </button>
        </div>

        {/* Filter chip + view options (mirrors Linear) */}
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 text-xs font-medium text-foreground"
            >
              All projects
            </button>
            <button
              type="button"
              aria-label="Group by"
              className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Layers className="size-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <HeaderIconButton aria-label="Filter">
              <Filter className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton aria-label="Display options">
              <SlidersHorizontal className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton aria-label="Toggle right sidebar">
              <PanelRight className="size-4" />
            </HeaderIconButton>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <ProjectsTable projects={projects} />
        </div>
      </div>
    </>
  )
}
