import { notFound } from "next/navigation"
import { InitiativeOverview } from "@/components/initiatives/initiative-overview"
import { getInitiativeDetail } from "@/lib/initiatives-api"
import { mapInitiativeDetailToViewModel } from "@/lib/initiatives-mappers"

export default async function InitiativeOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const detail = await getInitiativeDetail(slug)

  if (!detail) notFound()

  const { initiative } = mapInitiativeDetailToViewModel(detail)

  return (
    <InitiativeOverview initiative={initiative} />
  )
}
