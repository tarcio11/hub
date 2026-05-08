import { notFound } from "next/navigation"
import { InitiativeDocumentationPanel } from "@/components/initiatives/initiative-documentation-panel"
import { getInitiativeDetail } from "@/lib/initiatives-api"
import { mapInitiativeDetailToViewModel } from "@/lib/initiatives-mappers"

export default async function InitiativeDocumentationPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const detail = await getInitiativeDetail(slug)

  if (!detail) notFound()

  const { initiative, markdownContent } = mapInitiativeDetailToViewModel(detail)

  return (
    <InitiativeDocumentationPanel
      initiativeName={initiative.name}
      markdownContent={markdownContent}
      references={initiative.documentationRefs}
    />
  )
}
