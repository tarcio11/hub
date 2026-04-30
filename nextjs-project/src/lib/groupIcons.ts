import {
  FileText,
  GitBranch,
  Layers,
  Network,
  Link2,
  FolderOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * Maps a group name (case-insensitive) to the appropriate Lucide icon.
 * Falls back to FolderOpen for unknown groups.
 */
export function getGroupIcon(groupName: string): LucideIcon {
  const name = groupName.toLowerCase();
  if (name.includes("doc") || name === "documentation") return FileText;
  if (name.includes("rep") || name.includes("repo")) return GitBranch;
  if (name.includes("design")) return Layers;
  if (
    name.includes("system") ||
    name.includes("arquitetura") ||
    name.includes("architecture")
  )
    return Network;
  if (name.includes("link")) return Link2;
  return FolderOpen;
}
