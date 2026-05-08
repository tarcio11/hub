"use client"

import { useMemo, useState, useTransition, type FormEvent } from "react"
import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Box, MessageSquare, SmilePlus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import {
  createProjectCommentAction,
  createProjectReactionAction,
  createProjectUpdateAction,
} from "@/app/[locale]/projects/actions"
import {
  HealthIcon,
  healthColorClass,
  healthLabel,
} from "@/components/status-icons"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { HealthStatus } from "@/lib/data"
import type {
  ProjectActivityEntryApiResponse,
  ProjectDetailApiResponse,
} from "@/lib/projects-api"
import {
  initialProjectsMutationState,
  type ProjectsMutationErrorKey,
} from "@/lib/projects-mutation-state"
import { cn } from "@/lib/utils"
import {
  showProjectsMutationError,
  showProjectsMutationSuccess,
} from "./projects-mutation-feedback"
import { ProjectsMutationError } from "./projects-mutation-error"

const quickReactions = ["👍", "🎉", "✅", "👀", "🚀"] as const

const healthStatuses = [
  "on-track",
  "at-risk",
  "off-track",
  "no-update",
] as const

const selectClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

export function ProjectActivityPanel({
  slug,
  createdAt,
  leadEmail,
  health,
  entries,
}: {
  slug: string
  createdAt: string
  leadEmail: string
  health: ProjectDetailApiResponse["health"]
  entries: ProjectActivityEntryApiResponse[]
}) {
  const router = useRouter()
  const t = useTranslations("statusIcons")
  const tActivity = useTranslations("projectActivity")
  const tMutations = useTranslations("projectMutations")
  const [mode, setMode] = useState<"update" | "comment">("update")
  const [selectedEntryId, setSelectedEntryId] = useState(entries[0]?.id ?? "")
  const [errorKey, setErrorKey] = useState<ProjectsMutationErrorKey>()
  const [isPending, startTransition] = useTransition()

  const entryOptions = useMemo(
    () =>
      entries.map((entry) => ({
        id: entry.id,
        label: `${format(new Date(entry.occurredAt), "dd/MM")} · ${entry.body.slice(0, 60)}`,
      })),
    [entries],
  )

  function handleComposerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formElement = event.currentTarget
    const formData = new FormData(formElement)
    setErrorKey(undefined)

    startTransition(async () => {
      const result =
        mode === "update"
          ? await createProjectUpdateAction(
              slug,
              initialProjectsMutationState,
              formData,
            )
          : await createProjectCommentAction(
              slug,
              selectedEntryId,
              initialProjectsMutationState,
              formData,
            )

      if (result.status === "error") {
        setErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      formElement.reset()
      showProjectsMutationSuccess(
        tMutations(mode === "update" ? "success.updateCreated" : "success.commentCreated"),
      )
      router.refresh()
    })
  }

  function handleReaction(entryId: string, emoji: string) {
    setErrorKey(undefined)

    startTransition(async () => {
      const formData = new FormData()
      formData.set("emoji", emoji)

      const result = await createProjectReactionAction(
        slug,
        entryId,
        initialProjectsMutationState,
        formData,
      )

      if (result.status === "error") {
        setErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      showProjectsMutationSuccess(tMutations("success.reactionCreated"))
      router.refresh()
    })
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-24 space-y-8">
      <section
        aria-label={tActivity("newComment")}
        className="rounded-lg border border-border bg-card"
      >
        <div className="flex items-center gap-1 border-b border-border px-3 py-2 text-xs">
          <button
            type="button"
            onClick={() => setMode("comment")}
            className={cn(
              "rounded-md px-2 py-1 font-medium",
              mode === "comment"
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {tActivity("comment")}
          </button>
          <button
            type="button"
            onClick={() => setMode("update")}
            className={cn(
              "rounded-md px-2 py-1 font-medium",
              mode === "update"
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {tActivity("update")}
          </button>
        </div>

        <form className="space-y-3 px-4 py-4" onSubmit={handleComposerSubmit}>
          {mode === "comment" && (
            <div className="space-y-2">
              <Label htmlFor="comment-target-entry">
                {tActivity("commentTargetLabel")}
              </Label>
              <select
                id="comment-target-entry"
                className={selectClassName}
                value={selectedEntryId}
                onChange={(event) => setSelectedEntryId(event.target.value)}
                disabled={isPending || entryOptions.length === 0}
              >
                {entryOptions.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                {tActivity("commentModeDescription")}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="activity-body">
              {mode === "update"
                ? tActivity("updateBodyLabel")
                : tActivity("commentBodyLabel")}
            </Label>
            <Textarea
              id="activity-body"
              name="body"
              required
              minLength={mode === "update" ? 3 : 1}
              className="min-h-28"
              placeholder={tActivity("placeholder")}
              disabled={isPending || (mode === "comment" && entryOptions.length === 0)}
            />
          </div>

          {mode === "update" && (
            <div className="space-y-2">
              <Label htmlFor="activity-health">{tActivity("healthSnapshotLabel")}</Label>
              <select
                id="activity-health"
                name="healthSnapshot"
                className={selectClassName}
                defaultValue={health}
                disabled={isPending}
              >
                {healthStatuses.map((status) => (
                  <option key={status} value={status}>
                    {healthLabel(status, t)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <ProjectsMutationError errorKey={errorKey} t={tMutations} />

          <div className="flex items-center justify-end border-t border-border pt-3">
            <Button
              type="submit"
              disabled={isPending || (mode === "comment" && entryOptions.length === 0)}
            >
              {isPending
                ? tMutations("saving")
                : mode === "update"
                  ? tActivity("submitUpdate")
                  : tActivity("submitComment")}
            </Button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-sm font-medium text-muted-foreground">
            {tActivity("threadTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {tActivity("threadDescription")}
          </p>
        </div>

        {entries.map((entry) => {
          const entryHealth = (entry.healthSnapshot ?? health) as HealthStatus
          const reactionGroups = groupReactions(entry.reactions)

          return (
            <article key={entry.id} className="rounded-lg border border-border bg-card">
              <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 font-medium",
                    healthColorClass(entryHealth),
                  )}
                >
                  <HealthIcon health={entryHealth} />
                  <span>{healthLabel(entryHealth, t)}</span>
                </span>
                <span
                  aria-hidden
                  className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-cyan-600 text-[10px] font-semibold text-black"
                >
                  {entry.authorName.slice(0, 2).toUpperCase()}
                </span>
                <span className="truncate text-muted-foreground">{entry.authorEmail}</span>
                <span aria-hidden className="text-muted-foreground/60">
                  ·
                </span>
                <span className="text-muted-foreground">
                  {formatDistanceToNow(new Date(entry.occurredAt), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>
              </header>

              <div className="space-y-4 px-4 py-3">
                <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
                  {entry.body}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {quickReactions.map((emoji) => (
                    <Button
                      key={`${entry.id}-${emoji}`}
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleReaction(entry.id, emoji)}
                    >
                      <SmilePlus className="size-3.5" />
                      <span>{emoji}</span>
                    </Button>
                  ))}
                </div>

                {reactionGroups.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {reactionGroups.map((reaction) => (
                      <span
                        key={`${entry.id}-${reaction.emoji}`}
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
                      >
                        <span>{reaction.emoji}</span>
                        <span>{reaction.count}</span>
                      </span>
                    ))}
                  </div>
                )}

                {entry.comments.length > 0 && (
                  <div className="space-y-2 rounded-md border border-border bg-background/60 p-3">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {tActivity("commentsTitle")}
                    </h3>
                    <ul className="space-y-2">
                      {entry.comments.map((comment) => (
                        <li key={comment.id} className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {comment.authorName}
                            </span>
                            <span>{comment.authorEmail}</span>
                            <span aria-hidden>·</span>
                            <span>
                              {formatDistanceToNow(new Date(comment.createdAt), {
                                addSuffix: true,
                                locale: ptBR,
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/90">{comment.body}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-2 text-muted-foreground">
                  <MessageSquare className="size-4" aria-hidden />
                  <span className="text-xs">
                    {entry.comments.length} {tActivity("commentsCountLabel")}
                  </span>
                </div>
              </div>
            </article>
          )
        })}
      </section>

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Box className="size-4" aria-hidden />
        <span>
          {leadEmail} {tActivity("createdProject")} ·{" "}
          {format(new Date(createdAt), "dd MMM", { locale: ptBR })}
        </span>
      </p>
    </div>
  )
}

function groupReactions(reactions: ProjectActivityEntryApiResponse["reactions"]) {
  return Array.from(
    reactions.reduce((groups, reaction) => {
      groups.set(reaction.emoji, (groups.get(reaction.emoji) ?? 0) + 1)
      return groups
    }, new Map<string, number>()),
  ).map(([emoji, count]) => ({ emoji, count }))
}
