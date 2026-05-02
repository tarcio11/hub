"use client"

import { useRouter } from "next/navigation"
import { Box, Rocket, FileText, Github, HardDrive, KanbanSquare, Layers, Inbox } from "lucide-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { projects, initiatives } from "@/lib/data"

interface CommandMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const router = useRouter()

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search projects, docs, repos…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => go("/projects")}>
            <Box className="size-4" />
            <span>Projects</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/initiatives")}>
            <Rocket className="size-4" />
            <span>Initiatives</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/inbox")}>
            <Inbox className="size-4" />
            <span>Inbox</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/views")}>
            <Layers className="size-4" />
            <span>Views</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Projects">
          {projects.map((p) => (
            <CommandItem key={p.id} onSelect={() => go(`/projects/${p.slug}`)}>
              <Box className="size-4" />
              <span>{p.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Initiatives">
          {initiatives.map((i) => (
            <CommandItem key={i.id} onSelect={() => go(`/initiatives/${i.slug}`)}>
              <Rocket className="size-4" />
              <span>{i.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Integrations">
          <CommandItem onSelect={() => go("/integrations/google-drive")}>
            <HardDrive className="size-4" />
            <span>Google Drive</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/integrations/github")}>
            <Github className="size-4" />
            <span>GitHub</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/integrations/kanbanize")}>
            <KanbanSquare className="size-4" />
            <span>Kanbanize</span>
          </CommandItem>
          <CommandItem onSelect={() => go("/integrations/local")}>
            <FileText className="size-4" />
            <span>Local files</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
