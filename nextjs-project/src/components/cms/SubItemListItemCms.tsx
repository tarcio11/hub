"use client";

import { useState } from "react";
import { FileText, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { ReorderControls } from "@/components/cms/ReorderControls";
import type { SubItem } from "@/lib/types";

interface SubItemListItemCmsProps {
  subItem: SubItem;
  isFirst: boolean;
  isLast: boolean;
  isRemoving?: boolean;
  animationDelay?: number;
  onEdit: (id: string) => void;
  onDeleteRequest: (subItem: SubItem) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

export function SubItemListItemCms({
  subItem,
  isFirst,
  isLast,
  isRemoving = false,
  animationDelay = 0,
  onEdit,
  onDeleteRequest,
  onMoveUp,
  onMoveDown,
}: SubItemListItemCmsProps) {
  const [isHovered, setIsHovered] = useState(false);

  const TypeIcon = subItem.type === "document" ? FileText : ExternalLink;
  const typeBadgeLabel =
    subItem.type === "document" ? "Documento" : "Link externo";

  return (
    <li
      role="listitem"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        height: isRemoving ? "0" : "40px",
        opacity: isRemoving ? 0 : 1,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        gap: "8px",
        marginBottom: isRemoving ? 0 : "6px",
        border: `1px solid var(--color-border-muted)`,
        borderRadius: "var(--radius-md)",
        backgroundColor:
          isHovered && !isRemoving
            ? "var(--color-bg-default)"
            : "var(--color-bg-subtle)",
        transition: [
          `height var(--duration-slow) var(--ease-in)`,
          `opacity var(--duration-slow) var(--ease-in)`,
          `background-color var(--duration-fast) var(--ease-in-out)`,
          `margin-bottom var(--duration-slow) var(--ease-in)`,
        ].join(", "),
        animation: `card-enter var(--duration-normal) var(--ease-out) ${animationDelay}ms both`,
      }}
    >
      {/* Type icon */}
      <TypeIcon
        size={14}
        aria-hidden
        style={{ color: "var(--color-text-secondary)", flexShrink: 0 }}
      />

      {/* Title */}
      <span
        style={{
          flex: 1,
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: "var(--color-text-primary)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {subItem.title}
      </span>

      {/* Type badge */}
      <span
        aria-label={`Tipo: ${typeBadgeLabel}`}
        style={{
          fontSize: "0.6875rem",
          fontWeight: 500,
          letterSpacing: "0.025em",
          padding: "2px 6px",
          borderRadius: "var(--radius-xs)",
          backgroundColor: "var(--color-bg-muted)",
          color: "var(--color-text-tertiary)",
          flexShrink: 0,
          userSelect: "none",
        }}
      >
        {typeBadgeLabel}
      </span>

      {/* Reorder controls */}
      <ReorderControls
        onMoveUp={() => onMoveUp(subItem.id)}
        onMoveDown={() => onMoveDown(subItem.id)}
        disableUp={isFirst}
        disableDown={isLast}
      />

      {/* Action buttons — always visible on hover, focusable always */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          opacity: isHovered ? 1 : 0,
          transition: `opacity var(--duration-fast) var(--ease-in-out)`,
        }}
        aria-hidden={!isHovered}
      >
        {/* Edit */}
        <button
          type="button"
          aria-label={`Editar "${subItem.title}"`}
          tabIndex={isHovered ? 0 : -1}
          onClick={() => onEdit(subItem.id)}
          style={{
            width: "24px",
            height: "24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--radius-sm)",
            border: "none",
            background: "none",
            cursor: "pointer",
            color: "var(--color-text-secondary)",
            transition: `background-color var(--duration-fast) var(--ease-in-out)`,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor =
              "var(--color-bg-subtle)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor =
              "transparent";
          }}
        >
          <Pencil size={13} aria-hidden />
        </button>

        {/* Delete */}
        <button
          type="button"
          aria-label={`Remover "${subItem.title}"`}
          tabIndex={isHovered ? 0 : -1}
          onClick={() => onDeleteRequest(subItem)}
          style={{
            width: "24px",
            height: "24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--radius-sm)",
            border: "none",
            background: "none",
            cursor: "pointer",
            color: "var(--color-text-secondary)",
            transition: `background-color var(--duration-fast) var(--ease-in-out), color var(--duration-fast) var(--ease-in-out)`,
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--color-error-bg)";
            el.style.color = "var(--color-error-text)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "transparent";
            el.style.color = "var(--color-text-secondary)";
          }}
        >
          <Trash2 size={13} aria-hidden />
        </button>
      </div>
    </li>
  );
}
