import { MessageSquare, SmilePlus, PencilLine } from "lucide-react";
import {
  HealthIcon,
  healthLabel,
  healthColorClass,
} from "@/components/status-icons";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Project } from "@/lib/data";
import { cn } from "@/lib/utils";

export function LatestUpdate({
  project,
  projectSlug,
}: {
  project: Project
  projectSlug: string
}) {
  const update = project.latestUpdate;
  const t = useTranslations("statusIcons");
  const tU = useTranslations("latestUpdate");
  return (
    <section
      aria-labelledby="latest-update-title"
      className="rounded-lg border border-border bg-card"
    >
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2
          id="latest-update-title"
          className="text-sm font-medium text-muted-foreground"
        >
          {tU("title")}
        </h2>
        <Link
          href={`/projects/${projectSlug}/activity`}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <PencilLine className="size-3.5" aria-hidden />
          <span>{tU("update")}</span>
        </Link>
      </header>

      <div className="space-y-3 px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 font-medium",
              healthColorClass(update.health),
            )}
          >
            <HealthIcon health={update.health} />
            <span>{healthLabel(update.health, t)}</span>
          </span>
          <span
            aria-hidden
            className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-cyan-600 text-[10px] font-semibold text-black"
            title={update.author}
          >
            {update.author.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate text-muted-foreground">
            {update.authorEmail}
          </span>
          <span aria-hidden className="text-muted-foreground/60">
            ·
          </span>
          <span className="text-muted-foreground">
            {formatDistanceToNow(update.date, {
              addSuffix: true,
              locale: ptBR,
            })}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-foreground/90 text-pretty">
          {update.body}
        </p>

        <div className="flex items-center gap-1 pt-1 text-muted-foreground">
          <Link
            href={`/projects/${projectSlug}/activity`}
            aria-label={tU("comment")}
            className="grid size-7 place-items-center rounded-md hover:bg-accent hover:text-foreground"
          >
            <MessageSquare className="size-4" />
          </Link>
          <Link
            href={`/projects/${projectSlug}/activity`}
            aria-label={tU("addReaction")}
            className="grid size-7 place-items-center rounded-md hover:bg-accent hover:text-foreground"
          >
            <SmilePlus className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
