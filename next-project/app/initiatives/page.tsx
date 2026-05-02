import { Calendar, Plus, Rocket } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Progress } from "@/components/ui/progress"
import { HealthIcon, healthLabel } from "@/components/status-icons"
import { initiatives } from "@/lib/data"

export default function InitiativesPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Initiatives" }]} />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">Initiatives</h1>
          <button
            type="button"
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            aria-label="New initiative"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <div className="border-b border-border px-4 pb-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1 text-xs font-medium text-foreground"
          >
            All initiatives
          </button>
        </div>

        <div className="grid grid-cols-[28px_minmax(220px,2fr)_minmax(140px,1fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(140px,0.9fr)] items-center gap-2 border-b border-border px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          <span />
          <span>Name</span>
          <span>Health</span>
          <span>Owner</span>
          <span>Target date</span>
          <span>Progress</span>
        </div>

        <ul role="list" className="flex-1 divide-y divide-border overflow-y-auto">
          {initiatives.map((i) => (
            <li
              key={i.id}
              className="grid grid-cols-[28px_minmax(220px,2fr)_minmax(140px,1fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_minmax(140px,0.9fr)] items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent/40"
            >
              <span />
              <span className="flex min-w-0 items-center gap-2">
                <Rocket className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="truncate font-medium text-foreground">{i.name}</span>
                <span className="hidden truncate text-xs text-muted-foreground md:inline">
                  · {i.summary}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <HealthIcon health={i.health} />
                <span className="text-foreground">{healthLabel(i.health)}</span>
              </span>
              <span className="flex items-center gap-2 text-foreground">
                <span
                  aria-hidden
                  className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white"
                >
                  {i.owner.slice(0, 2).toUpperCase()}
                </span>
                {i.owner}
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="size-3.5" aria-hidden />
                <span className="text-foreground">{i.targetDate}</span>
              </span>
              <span className="flex items-center gap-2">
                <Progress value={i.progress} className="h-1.5 flex-1" />
                <span className="w-9 text-right tabular-nums text-xs text-muted-foreground">
                  {i.progress}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
