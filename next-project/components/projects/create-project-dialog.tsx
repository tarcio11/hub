"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { createProjectAction } from "@/app/[locale]/projects/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  initialProjectsMutationState,
  type ProjectsMutationErrorKey,
} from "@/lib/projects-mutation-state"
import { projectStatusLabel, priorityLabel } from "@/components/status-icons"
import {
  showProjectsMutationError,
  showProjectsMutationSuccess,
} from "./projects-mutation-feedback"
import { ProjectsMutationError } from "./projects-mutation-error"

const projectStatuses = [
  "backlog",
  "planned",
  "in-progress",
  "completed",
  "cancelled",
] as const

const projectPriorities = [
  "no-priority",
  "low",
  "medium",
  "high",
  "urgent",
] as const

const selectClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

export function CreateProjectDialog() {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const t = useTranslations("projects")
  const tStatus = useTranslations("statusIcons")
  const tMutations = useTranslations("projectMutations")
  const [open, setOpen] = useState(false)
  const [errorKey, setErrorKey] = useState<ProjectsMutationErrorKey>()
  const [isPending, startTransition] = useTransition()

  function resetFormState() {
    setErrorKey(undefined)
    formRef.current?.reset()
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      resetFormState()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formElement = event.currentTarget
    const formData = new FormData(formElement)

    setErrorKey(undefined)

    startTransition(async () => {
      const result = await createProjectAction(
        initialProjectsMutationState,
        formData,
      )

      if (result.status === "error") {
        setErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      resetFormState()
      setOpen(false)
      showProjectsMutationSuccess(tMutations("success.projectCreated"))

      if (result.createdSlug) {
        router.push(`/projects/${result.createdSlug}`)
        return
      }

      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label={t("newProject")}
        >
          <Plus className="size-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("newProject")}</DialogTitle>
          <DialogDescription>{t("newProjectDescription")}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="project-name">{t("form.nameLabel")}</Label>
              <Input id="project-name" name="name" required minLength={3} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-slug">{t("form.slugLabel")}</Label>
              <Input
                id="project-slug"
                name="slug"
                placeholder={t("form.slugPlaceholder")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-target-date">{t("form.targetDateLabel")}</Label>
              <Input id="project-target-date" name="targetDate" type="date" />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="project-summary">{t("form.summaryLabel")}</Label>
              <Textarea
                id="project-summary"
                name="summary"
                required
                minLength={3}
                className="min-h-20"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="project-description">{t("form.descriptionLabel")}</Label>
              <Textarea
                id="project-description"
                name="description"
                required
                minLength={3}
                className="min-h-28"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-status">{t("form.statusLabel")}</Label>
              <select id="project-status" name="status" className={selectClassName} defaultValue="">
                <option value="">{t("form.statusPlaceholder")}</option>
                {projectStatuses.map((status) => (
                  <option key={status} value={status}>
                    {projectStatusLabel(status, tStatus)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-priority">{t("form.priorityLabel")}</Label>
              <select
                id="project-priority"
                name="priority"
                className={selectClassName}
                defaultValue=""
              >
                <option value="">{t("form.priorityPlaceholder")}</option>
                {projectPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priorityLabel(priority, tStatus)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-lead-name">{t("form.leadNameLabel")}</Label>
              <Input id="project-lead-name" name="leadName" required minLength={2} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-lead-initials">{t("form.leadInitialsLabel")}</Label>
              <Input
                id="project-lead-initials"
                name="leadInitials"
                required
                maxLength={12}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="project-lead-email">{t("form.leadEmailLabel")}</Label>
              <Input id="project-lead-email" name="leadEmail" type="email" required />
            </div>
          </div>

          <ProjectsMutationError errorKey={errorKey} t={tMutations} />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              {tMutations("cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? tMutations("creating") : tMutations("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
