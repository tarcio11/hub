import { notFound } from "next/navigation"
import { ProjectActivityPanel } from "@/components/projects/project-activity-panel"
import { getProjectDetail } from "@/lib/projects-api"

export default async function ProjectActivityPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const detail = await getProjectDetail(slug)

  if (!detail) notFound()

  return (
    <ProjectActivityPanel
      slug={detail.slug}
      createdAt={detail.createdAt}
      leadEmail={detail.lead.email}
      health={detail.health}
      entries={detail.activityEntries}
    />
  )
}
