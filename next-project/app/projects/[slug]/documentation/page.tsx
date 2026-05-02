import { notFound } from "next/navigation"
import { ExternalLink, Plus, Upload, Search } from "lucide-react"
import { IntegrationIcon, integrationLabel } from "@/components/status-icons"
import { getProjectBySlug } from "@/lib/data"
import type { Integration } from "@/lib/data"

export default async function ProjectDocumentationPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()

  // Group documents by source
  const groups = project.documents.reduce<Record<Integration, typeof project.documents>>(
    (acc, doc) => {
      acc[doc.source] = acc[doc.source] || []
      acc[doc.source].push(doc)
      return acc
    },
    {} as Record<Integration, typeof project.documents>,
  )

  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-8 pb-24 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground">Documentation</h1>
          <p className="text-sm text-muted-foreground">
            All references for {project.name}, aggregated across integrations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Search className="size-3.5" /> Search
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Upload className="size-3.5" /> Upload
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="size-3.5" /> Add link
          </button>
        </div>
      </div>

      {(Object.keys(groups) as Integration[]).map((source) => (
        <section key={source} aria-labelledby={`docs-${source}`} className="space-y-2">
          <h2
            id={`docs-${source}`}
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            <IntegrationIcon source={source} />
            <span>{integrationLabel(source)}</span>
            <span className="text-muted-foreground/60">· {groups[source].length}</span>
          </h2>

          <ul role="list" className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {groups[source].map((doc) => (
              <li key={doc.id}>
                <a
                  href={doc.url}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/40"
                >
                  <IntegrationIcon source={doc.source} className="size-4" />
                  <span className="min-w-0 flex-1 truncate text-foreground">{doc.title}</span>
                  <span className="hidden truncate text-xs text-muted-foreground sm:inline">
                    {doc.author ? `by ${doc.author}` : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{doc.updatedAt}</span>
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
