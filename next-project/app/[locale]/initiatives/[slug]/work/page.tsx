import { notFound } from "next/navigation"
import { InitiativeTaskList } from "@/components/initiatives/initiative-task-list"
import { InitiativeWorkBoard } from "@/components/initiatives/initiative-work-board"
import { getInitiativeDetail } from "@/lib/initiatives-api"
import { mapInitiativeDetailToViewModel } from "@/lib/initiatives-mappers"

export default async function InitiativeWorkPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const detail = await getInitiativeDetail(slug)

  if (!detail) notFound()

  const { initiative } = mapInitiativeDetailToViewModel(detail)

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 pt-8 pb-24">
      <InitiativeWorkBoard initiative={initiative} />
      <InitiativeTaskList tasks={initiative.tasks} />
    </div>
  )
}
