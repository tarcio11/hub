// Centralized mock data for the Documentation Hub.
// In production this will be replaced by integration adapters
// (Google Drive, GitHub, Kanbanize, Local Files).

export type HealthStatus = "on-track" | "at-risk" | "off-track" | "no-update"
export type Priority = "no-priority" | "low" | "medium" | "high" | "urgent"
export type ProjectStatus = "backlog" | "planned" | "in-progress" | "completed" | "cancelled"

export type Integration = "google-drive" | "github" | "kanbanize" | "local"

export interface LatestUpdate {
  health: HealthStatus
  author: string
  authorEmail: string
  timeAgo: string
  body: string
}

export interface DocumentRef {
  id: string
  title: string
  source: Integration
  url: string
  updatedAt: string
  author?: string
}

export interface RepoRef {
  id: string
  name: string
  org: string
  description: string
  stars: number
  openPRs: number
  defaultBranch: string
  url: string
}

export interface ArchitectureNote {
  id: string
  title: string
  summary: string
  source: Integration
  updatedAt: string
}

export interface Project {
  id: string
  slug: string
  name: string
  summary: string
  description: string
  health: HealthStatus
  priority: Priority
  status: ProjectStatus
  progress: number // 0-100
  lead: { name: string; initials: string; email: string }
  targetDate: string | null
  issuesCount: number
  integrations: Integration[]
  latestUpdate: LatestUpdate
  documents: DocumentRef[]
  repos: RepoRef[]
  architecture: ArchitectureNote[]
}

export interface Initiative {
  id: string
  slug: string
  name: string
  summary: string
  health: HealthStatus
  progress: number
  owner: string
  targetDate: string
  projectsCount: number
  blockers: number
}

export const projects: Project[] = [
  {
    id: "p_auth",
    slug: "auth-service",
    name: "Auth Service",
    summary: "Centralized identity and access management for all internal products.",
    description:
      "The Auth Service is the single source of truth for identity, sessions and permissions across our product suite. It exposes OAuth 2.1 + OIDC endpoints and a small admin API for managing tenants.",
    health: "on-track",
    priority: "high",
    status: "in-progress",
    progress: 64,
    lead: { name: "Tarcio Almeida", initials: "TA", email: "tarcio_x@hotmail.com" },
    targetDate: "Dec 18",
    issuesCount: 12,
    integrations: ["google-drive", "github", "kanbanize"],
    latestUpdate: {
      health: "on-track",
      author: "Tarcio",
      authorEmail: "tarcio_x@hotmail.com",
      timeAgo: "3min ago",
      body: "Finished the SSO migration plan and reviewed the rollout schedule with the platform team. Staging deploys this week.",
    },
    documents: [
      {
        id: "d1",
        title: "Auth Service — RFC 014 (SSO Migration)",
        source: "google-drive",
        url: "#",
        updatedAt: "2 days ago",
        author: "Tarcio",
      },
      {
        id: "d2",
        title: "OIDC client onboarding checklist",
        source: "google-drive",
        url: "#",
        updatedAt: "5 days ago",
        author: "Maria",
      },
      {
        id: "d3",
        title: "README.md",
        source: "github",
        url: "#",
        updatedAt: "1 day ago",
        author: "platform-bot",
      },
      {
        id: "d4",
        title: "Threat model — sessions",
        source: "local",
        url: "#",
        updatedAt: "3 weeks ago",
      },
    ],
    repos: [
      {
        id: "r1",
        name: "auth-service",
        org: "acme",
        description: "Core identity service. Issues OAuth 2.1 / OIDC tokens.",
        stars: 42,
        openPRs: 4,
        defaultBranch: "main",
        url: "#",
      },
      {
        id: "r2",
        name: "auth-sdk-js",
        org: "acme",
        description: "TypeScript client for the Auth Service.",
        stars: 18,
        openPRs: 1,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [
      {
        id: "a1",
        title: "System diagram — token issuance flow",
        summary: "End-to-end flow from client redirect to token issuance, including refresh strategy.",
        source: "google-drive",
        updatedAt: "1 week ago",
      },
      {
        id: "a2",
        title: "Data model — tenants & memberships",
        summary: "Tables, RLS policies, and migration order for tenant isolation.",
        source: "local",
        updatedAt: "2 weeks ago",
      },
    ],
  },
  {
    id: "p_billing",
    slug: "billing-api",
    name: "Billing API",
    summary: "Usage metering, invoicing, and Stripe sync for the platform.",
    description:
      "Billing API consumes usage events, aggregates them, and produces invoices. It is the contract between product engineering and finance.",
    health: "at-risk",
    priority: "urgent",
    status: "in-progress",
    progress: 42,
    lead: { name: "Maria Silva", initials: "MS", email: "maria@acme.dev" },
    targetDate: "Nov 30",
    issuesCount: 23,
    integrations: ["github", "kanbanize", "local"],
    latestUpdate: {
      health: "at-risk",
      author: "Maria",
      authorEmail: "maria@acme.dev",
      timeAgo: "1h ago",
      body: "Stripe webhook dedup is taking longer than expected — adding an idempotency layer this sprint to unblock invoicing.",
    },
    documents: [
      { id: "d1", title: "Invoicing spec v3", source: "google-drive", url: "#", updatedAt: "Yesterday" },
      { id: "d2", title: "README.md", source: "github", url: "#", updatedAt: "3 days ago" },
      { id: "d3", title: "Stripe sync runbook", source: "local", url: "#", updatedAt: "1 week ago" },
    ],
    repos: [
      {
        id: "r1",
        name: "billing-api",
        org: "acme",
        description: "Metering, aggregation, and invoice generation.",
        stars: 12,
        openPRs: 7,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [
      {
        id: "a1",
        title: "Event ingestion pipeline",
        summary: "Kafka topics, partition strategy, and retention windows.",
        source: "google-drive",
        updatedAt: "4 days ago",
      },
    ],
  },
  {
    id: "p_design",
    slug: "design-system",
    name: "Design System",
    summary: "Shared components, tokens, and patterns for all product surfaces.",
    description:
      "A versioned package of React components, design tokens, and Figma libraries. Owned by the Platform UX team.",
    health: "on-track",
    priority: "medium",
    status: "in-progress",
    progress: 78,
    lead: { name: "Ana Costa", initials: "AC", email: "ana@acme.dev" },
    targetDate: "Jan 10",
    issuesCount: 9,
    integrations: ["google-drive", "github"],
    latestUpdate: {
      health: "on-track",
      author: "Ana",
      authorEmail: "ana@acme.dev",
      timeAgo: "Yesterday",
      body: "Shipped v2.4 with the new ButtonGroup and InputGroup primitives. Migration guide is published.",
    },
    documents: [
      { id: "d1", title: "Tokens reference", source: "google-drive", url: "#", updatedAt: "2 days ago" },
      { id: "d2", title: "README.md", source: "github", url: "#", updatedAt: "Yesterday" },
    ],
    repos: [
      {
        id: "r1",
        name: "design-system",
        org: "acme",
        description: "React component library + tokens.",
        stars: 134,
        openPRs: 2,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [
      {
        id: "a1",
        title: "Theming architecture",
        summary: "How tokens flow from Figma → CSS variables → component props.",
        source: "google-drive",
        updatedAt: "1 month ago",
      },
    ],
  },
  {
    id: "p_data",
    slug: "data-platform",
    name: "Data Platform",
    summary: "Warehouse, lineage, and self-serve analytics tooling.",
    description: "ELT pipelines, semantic layer, and BI integrations.",
    health: "off-track",
    priority: "high",
    status: "in-progress",
    progress: 28,
    lead: { name: "João Pereira", initials: "JP", email: "joao@acme.dev" },
    targetDate: "Feb 28",
    issuesCount: 31,
    integrations: ["google-drive", "github", "kanbanize", "local"],
    latestUpdate: {
      health: "off-track",
      author: "João",
      authorEmail: "joao@acme.dev",
      timeAgo: "2 days ago",
      body: "Lineage rollout blocked by warehouse migration. Re-scoping to land a smaller MVP by EOQ.",
    },
    documents: [
      { id: "d1", title: "Warehouse migration plan", source: "google-drive", url: "#", updatedAt: "3 days ago" },
    ],
    repos: [
      {
        id: "r1",
        name: "data-platform",
        org: "acme",
        description: "dbt models + lineage graph.",
        stars: 7,
        openPRs: 11,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [
      {
        id: "a1",
        title: "Semantic layer overview",
        summary: "How metrics are defined, versioned and consumed.",
        source: "local",
        updatedAt: "2 weeks ago",
      },
    ],
  },
  {
    id: "p_mobile",
    slug: "mobile-app",
    name: "Mobile App",
    summary: "iOS and Android customer-facing application.",
    description: "React Native client. Ships every two weeks.",
    health: "no-update",
    priority: "low",
    status: "planned",
    progress: 5,
    lead: { name: "Lucas Reis", initials: "LR", email: "lucas@acme.dev" },
    targetDate: "Mar 15",
    issuesCount: 4,
    integrations: ["github"],
    latestUpdate: {
      health: "no-update",
      author: "Lucas",
      authorEmail: "lucas@acme.dev",
      timeAgo: "2 weeks ago",
      body: "Kickoff scheduled for next month. Discovery docs are being collected.",
    },
    documents: [{ id: "d1", title: "README.md", source: "github", url: "#", updatedAt: "2 weeks ago" }],
    repos: [
      {
        id: "r1",
        name: "mobile-app",
        org: "acme",
        description: "React Native + Expo client.",
        stars: 22,
        openPRs: 0,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [],
  },
  {
    id: "p_infra",
    slug: "infra-platform",
    name: "Infra Platform",
    summary: "Kubernetes, observability and developer experience.",
    description: "Internal developer platform built on top of Kubernetes.",
    health: "on-track",
    priority: "medium",
    status: "in-progress",
    progress: 88,
    lead: { name: "Renata Dias", initials: "RD", email: "renata@acme.dev" },
    targetDate: "Dec 05",
    issuesCount: 6,
    integrations: ["github", "kanbanize", "local"],
    latestUpdate: {
      health: "on-track",
      author: "Renata",
      authorEmail: "renata@acme.dev",
      timeAgo: "5h ago",
      body: "Observability stack is fully migrated to OpenTelemetry. Closing out the last alerting tickets.",
    },
    documents: [
      { id: "d1", title: "Runbook — incidents", source: "local", url: "#", updatedAt: "Yesterday" },
      { id: "d2", title: "README.md", source: "github", url: "#", updatedAt: "2 days ago" },
    ],
    repos: [
      {
        id: "r1",
        name: "infra-platform",
        org: "acme",
        description: "Terraform + Helm charts for the IDP.",
        stars: 9,
        openPRs: 3,
        defaultBranch: "main",
        url: "#",
      },
    ],
    architecture: [
      {
        id: "a1",
        title: "Cluster topology",
        summary: "Multi-region cluster layout and failover strategy.",
        source: "google-drive",
        updatedAt: "1 week ago",
      },
    ],
  },
]

export const initiatives: Initiative[] = [
  {
    id: "i_q4",
    slug: "q4-platform-readiness",
    name: "Q4 Platform Readiness",
    summary: "Stabilize core services ahead of the Q1 launch.",
    health: "on-track",
    progress: 71,
    owner: "Tarcio",
    targetDate: "Dec 31",
    projectsCount: 4,
    blockers: 2,
  },
  {
    id: "i_billing",
    slug: "billing-overhaul",
    name: "Billing Overhaul",
    summary: "Replace legacy invoicing with the new Billing API.",
    health: "at-risk",
    progress: 38,
    owner: "Maria",
    targetDate: "Jan 31",
    projectsCount: 2,
    blockers: 5,
  },
  {
    id: "i_dx",
    slug: "developer-experience",
    name: "Developer Experience",
    summary: "Cut local setup time to under 5 minutes.",
    health: "on-track",
    progress: 52,
    owner: "Renata",
    targetDate: "Feb 15",
    projectsCount: 3,
    blockers: 1,
  },
]

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
