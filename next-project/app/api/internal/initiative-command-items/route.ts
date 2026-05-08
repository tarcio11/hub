import { NextResponse } from "next/server"
import { getInitiativeSummaries } from "@/lib/initiatives-api"

export async function GET() {
  const initiatives = await getInitiativeSummaries()

  return NextResponse.json(
    initiatives.map((initiative) => ({
      id: initiative.id,
      slug: initiative.slug,
      name: initiative.name,
      summary: initiative.summary,
    })),
  )
}
