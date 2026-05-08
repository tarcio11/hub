import { NextResponse } from "next/server"
import { getProjectSummaries } from "@/lib/projects-api"

export async function GET() {
  const projects = await getProjectSummaries()

  return NextResponse.json(
    projects.map((project) => ({
      id: project.id,
      slug: project.slug,
      name: project.name,
      summary: project.summary,
    })),
  )
}
