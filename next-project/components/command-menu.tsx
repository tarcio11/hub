"use client"

import { type ComponentType, useEffect, useState } from "react"
import { useRouter } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { Box, Rocket } from "lucide-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { uiAffordances, type SupportedNavigationItemId } from "@/lib/feature-flags"

interface ProjectCommandItem {
  id: string
  slug: string
  name: string
  summary: string
}

interface InitiativeCommandItem {
  id: string
  slug: string
  name: string
  summary: string
}

interface CommandMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const navigationIcons: Record<SupportedNavigationItemId, ComponentType<{ className?: string }>> =
  {
    projects: Box,
    initiatives: Rocket,
  }

async function loadCommandItems<T>(href: string) {
  const response = await fetch(href, { cache: "no-store" })

  if (!response.ok) {
    throw new Error(`Failed to load command items with status ${response.status}`)
  }

  return (await response.json()) as T
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const router = useRouter()
  const t = useTranslations("commandMenu")
  const [projects, setProjects] = useState<ProjectCommandItem[] | null>(null)
  const [projectsLoadError, setProjectsLoadError] = useState(false)
  const [initiatives, setInitiatives] = useState<InitiativeCommandItem[] | null>(null)
  const [initiativesLoadError, setInitiativesLoadError] = useState(false)

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  useEffect(() => {
    if (!open) {
      return
    }

    let cancelled = false

    if (projects === null && !projectsLoadError) {
      void loadCommandItems<ProjectCommandItem[]>(uiAffordances.commandMenu.projectItemsHref)
        .then((items) => {
          if (!cancelled) {
            setProjects(items)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setProjectsLoadError(true)
          }
        })
    }

    if (initiatives === null && !initiativesLoadError) {
      void loadCommandItems<InitiativeCommandItem[]>(
        uiAffordances.commandMenu.initiativeItemsHref,
      )
        .then((items) => {
          if (!cancelled) {
            setInitiatives(items)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setInitiativesLoadError(true)
          }
        })
    }

    return () => {
      cancelled = true
    }
  }, [initiatives, initiativesLoadError, open, projects, projectsLoadError])

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={t("placeholder")} />
      <CommandList>
        <CommandEmpty>{t("noResults")}</CommandEmpty>

        <CommandGroup heading={t("navigate")}>
          {uiAffordances.commandMenu.navigation.map(({ id, href }) => {
            const Icon = navigationIcons[id]

            return (
              <CommandItem key={id} onSelect={() => go(href)}>
                <Icon className="size-4" />
                <span>{t(id)}</span>
              </CommandItem>
            )
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={t("projects")}>
          {projectsLoadError ? (
            <CommandItem disabled>
              <Box className="size-4" />
              <span>{t("projectsLoadError")}</span>
            </CommandItem>
          ) : projects === null ? (
            <CommandItem disabled>
              <Box className="size-4" />
              <span>{t("projectsLoading")}</span>
            </CommandItem>
          ) : (
            projects.map((project) => (
              <CommandItem key={project.id} onSelect={() => go(`/projects/${project.slug}`)}>
                <Box className="size-4" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate">{project.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{project.summary}</span>
                </div>
              </CommandItem>
            ))
          )}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={t("initiatives")}>
          {initiativesLoadError ? (
            <CommandItem disabled>
              <Rocket className="size-4" />
              <span>{t("initiativesLoadError")}</span>
            </CommandItem>
          ) : initiatives === null ? (
            <CommandItem disabled>
              <Rocket className="size-4" />
              <span>{t("initiativesLoading")}</span>
            </CommandItem>
          ) : (
            initiatives.map((initiative) => (
              <CommandItem key={initiative.id} onSelect={() => go(`/initiatives/${initiative.slug}`)}>
                <Rocket className="size-4" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate">{initiative.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {initiative.summary}
                  </span>
                </div>
              </CommandItem>
            ))
          )}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
