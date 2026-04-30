"use client";

import { useState } from "react";
import Link from "next/link";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  MoreHorizontal,
  Pencil,
  EyeOff,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { StatusBadge } from "@/components/cms/StatusBadge";
import { ReorderControls } from "@/components/cms/ReorderControls";
import type { Section } from "@/lib/types";

interface SectionListItemProps {
  section: Section;
  isFirst: boolean;
  isLast: boolean;
  isDeleting: boolean;
  onToggleStatus: (section: Section) => void;
  onDeleteRequest: (section: Section) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

export function SectionListItem({
  section,
  isFirst,
  isLast,
  isDeleting,
  onToggleStatus,
  onDeleteRequest,
  onMoveUp,
  onMoveDown,
}: SectionListItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Show hover-reveal actions when hovered OR dropdown is open
  const showActions = isHovered || dropdownOpen;

  return (
    <li
      role="listitem"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        height: isDeleting ? "0px" : "56px",
        opacity: isDeleting ? 0 : section.status === "inactive" ? 0.65 : 1,
        overflow: "hidden",
        backgroundColor:
          isHovered && !isDeleting
            ? "var(--color-bg-subtle)"
            : "var(--color-bg-default)",
        borderBottom: "1px solid var(--color-border-muted)",
        transition: [
          `height var(--duration-slow) var(--ease-in)`,
          `opacity var(--duration-slow) var(--ease-in)`,
          `background-color var(--duration-fast) var(--ease-in-out)`,
        ].join(", "),
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: "12px",
      }}
    >
      {/* Color dot — 8px */}
      <span
        aria-hidden="true"
        style={{
          width: 8,
          height: 8,
          borderRadius: "var(--radius-full)",
          backgroundColor: section.color,
          flexShrink: 0,
        }}
      />

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--color-text-primary)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {section.name}
          </span>
          {section.status === "inactive" && <StatusBadge status="inactive" />}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginTop: "2px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              color: "var(--color-text-tertiary)",
            }}
          >
            /{section.slug}
          </span>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
            }}
          >
            · {section.subItemCount}{" "}
            {section.subItemCount === 1 ? "sub-item" : "sub-itens"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          flexShrink: 0,
        }}
      >
        {/* Hover-reveal: Editar + ReorderControls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            opacity: showActions ? 1 : 0,
            transition: `opacity var(--duration-fast) var(--ease-in-out)`,
          }}
          aria-hidden={!showActions}
        >
          <Link
            href={`/cms/sections/${section.id}`}
            tabIndex={showActions ? 0 : -1}
            style={{
              height: "28px",
              padding: "0 10px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--color-border-default)",
              backgroundColor: "var(--color-bg-default)",
              color: "var(--color-text-primary)",
              fontSize: "0.8125rem",
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              textDecoration: "none",
              transition: `background-color var(--duration-fast) var(--ease-in-out)`,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                "var(--color-bg-subtle)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                "var(--color-bg-default)";
            }}
          >
            <Pencil size={13} aria-hidden />
            Editar
          </Link>

          <ReorderControls
            onMoveUp={() => onMoveUp(section.id)}
            onMoveDown={() => onMoveDown(section.id)}
            disableUp={isFirst}
            disableDown={isLast}
          />
        </div>

        {/* Always visible: Dropdown trigger */}
        <DropdownMenu.Root open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenu.Trigger asChild>
            <button
              aria-label={`Mais ações para ${section.name}`}
              style={{
                width: "28px",
                height: "28px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-md)",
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
                if (!dropdownOpen)
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "transparent";
              }}
            >
              <MoreHorizontal size={16} aria-hidden />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={4}
              style={{
                minWidth: "180px",
                backgroundColor: "var(--color-bg-elevated)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-lg)",
                padding: "4px",
                zIndex: 40,
                animation: `dropdown-enter var(--duration-normal) var(--ease-out) forwards`,
                outline: "none",
              }}
            >
              {/* Editar */}
              <DropdownMenu.Item asChild>
                <Link
                  href={`/cms/sections/${section.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    height: "32px",
                    padding: "0 12px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "0.8125rem",
                    color: "var(--color-text-primary)",
                    textDecoration: "none",
                    cursor: "pointer",
                    outline: "none",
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
                  <Pencil size={14} aria-hidden />
                  Editar
                </Link>
              </DropdownMenu.Item>

              {/* Inativar / Reativar */}
              <DropdownMenu.Item
                onSelect={() => onToggleStatus(section)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  height: "32px",
                  padding: "0 12px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.8125rem",
                  color: "var(--color-text-primary)",
                  cursor: "pointer",
                  outline: "none",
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
                {section.status === "active" ? (
                  <>
                    <EyeOff size={14} aria-hidden />
                    Inativar
                  </>
                ) : (
                  <>
                    <RotateCcw size={14} aria-hidden />
                    Reativar
                  </>
                )}
              </DropdownMenu.Item>

              <DropdownMenu.Separator
                style={{
                  height: "1px",
                  backgroundColor: "var(--color-border-muted)",
                  margin: "4px 0",
                }}
              />

              {/* Remover */}
              <DropdownMenu.Item
                onSelect={() => onDeleteRequest(section)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  height: "32px",
                  padding: "0 12px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.8125rem",
                  color: "#DC2626",
                  cursor: "pointer",
                  outline: "none",
                  transition: `background-color var(--duration-fast) var(--ease-in-out)`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "#FEF2F2";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "transparent";
                }}
              >
                <Trash2 size={14} aria-hidden />
                Remover
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </li>
  );
}
