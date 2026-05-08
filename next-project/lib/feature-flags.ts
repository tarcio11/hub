export type SupportedNavigationItemId = "projects" | "initiatives"

export interface SupportedNavigationItem {
  id: SupportedNavigationItemId
  href: string
}

const supportedWorkspaceNavigation = [
  { id: "projects", href: "/projects" },
  { id: "initiatives", href: "/initiatives" },
] as const satisfies readonly SupportedNavigationItem[]

export const uiAffordances = {
  sidebar: {
    workspaceNavigation: supportedWorkspaceNavigation,
  },
  commandMenu: {
    navigation: supportedWorkspaceNavigation,
    projectItemsHref: "/api/internal/project-command-items",
    initiativeItemsHref: "/api/internal/initiative-command-items",
  },
} as const
