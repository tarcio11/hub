// Centralized mock data for the Documentation Hub.
// In production this will be replaced by integration adapters
// (Google Drive, GitHub, Kanbanize, Local Files).

export type HealthStatus = "on-track" | "at-risk" | "off-track" | "no-update";
export type Priority = "no-priority" | "low" | "medium" | "high" | "urgent";
export type ProjectStatus =
  | "backlog"
  | "planned"
  | "in-progress"
  | "completed"
  | "cancelled";

export type Integration = "google-drive" | "github" | "kanbanize" | "local";

export interface LatestUpdate {
  health: HealthStatus;
  author: string;
  authorEmail: string;
  date: Date;
  body: string;
}

export interface DocumentRef {
  id: string;
  title: string;
  source: Integration;
  url: string;
  updatedAt: string;
  author?: string;
}

export interface RepoRef {
  id: string;
  name: string;
  org: string;
  description: string;
  stars: number;
  openPRs: number;
  defaultBranch: string;
  url: string;
}

export interface ArchitectureNote {
  id: string;
  title: string;
  summary: string;
  source: Integration;
  updatedAt: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  health: HealthStatus;
  priority: Priority;
  status: ProjectStatus;
  progress: number; // 0-100
  lead: { name: string; initials: string; email: string };
  targetDate: string | null;
  issuesCount: number;
  integrations: Integration[];
  latestUpdate: LatestUpdate;
  documents: DocumentRef[];
  repos: RepoRef[];
  architecture: ArchitectureNote[];
}

export type InitiativeDocumentationReference = DocumentRef;

export const designSystemProjects: Project[] = [
  {
    id: "p_auth",
    slug: "auth-service",
    name: "Serviço de Auth",
    summary: "Gerenciamento centralizado de identidade e acesso para todos os produtos internos.",
    description:
      "O Serviço de Auth é a fonte única da verdade para identidade, sessões e permissões em toda a nossa suíte de produtos. Expõe endpoints OAuth 2.1 + OIDC e uma pequena API de administração para gerenciar tenants.",
    health: "on-track",
    priority: "high",
    status: "in-progress",
    progress: 64,
    lead: {
      name: "Tarcio Almeida",
      initials: "TA",
      email: "tarcio_x@hotmail.com",
    },
    targetDate: "18/12",
    issuesCount: 12,
    integrations: ["google-drive", "github", "kanbanize"],
    latestUpdate: {
      health: "on-track",
      author: "Tarcio",
      authorEmail: "tarcio_x@hotmail.com",
      date: new Date(Date.now() - 3 * 60 * 1000),
      body: "Concluí o plano de migração SSO e revisei o cronograma de implantação com o time de plataforma. Deploys em staging ocorrem esta semana.",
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
        summary:
          "End-to-end flow from client redirect to token issuance, including refresh strategy.",
        source: "google-drive",
        updatedAt: "1 week ago",
      },
      {
        id: "a2",
        title: "Data model — tenants & memberships",
        summary:
          "Tables, RLS policies, and migration order for tenant isolation.",
        source: "local",
        updatedAt: "2 weeks ago",
      },
    ],
  },
  {
    id: "p_billing",
    slug: "billing-api",
    name: "API de Faturamento",
    summary: "Medição de uso, faturamento e sincronização com Stripe para a plataforma.",
    description:
      "A API de Faturamento consome eventos de uso, agrega-os e gera faturas. É o contrato entre a engenharia de produto e as finanças.",
    health: "at-risk",
    priority: "urgent",
    status: "in-progress",
    progress: 42,
    lead: { name: "Maria Silva", initials: "MS", email: "maria@acme.dev" },
    targetDate: "30/11",
    issuesCount: 23,
    integrations: ["github", "kanbanize", "local"],
    latestUpdate: {
      health: "at-risk",
      author: "Maria",
      authorEmail: "maria@acme.dev",
      date: new Date(Date.now() - 60 * 60 * 1000),
      body: "A deduplicação de webhooks do Stripe está demorando mais do que o esperado — adicionando uma camada de idempotência neste sprint para desbloquear o faturamento.",
    },
    documents: [
      {
        id: "d1",
        title: "Invoicing spec v3",
        source: "google-drive",
        url: "#",
        updatedAt: "Yesterday",
      },
      {
        id: "d2",
        title: "README.md",
        source: "github",
        url: "#",
        updatedAt: "3 days ago",
      },
      {
        id: "d3",
        title: "Stripe sync runbook",
        source: "local",
        url: "#",
        updatedAt: "1 week ago",
      },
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
    summary: "Componentes compartilhados, tokens e padrões para todas as superfícies de produto.",
    description:
      "Um pacote versionado de componentes React, tokens de design e bibliotecas do Figma. Mantido pelo time de Plataforma UX.",
    health: "on-track",
    priority: "medium",
    status: "in-progress",
    progress: 78,
    lead: { name: "Ana Costa", initials: "AC", email: "ana@acme.dev" },
    targetDate: "10/01",
    issuesCount: 9,
    integrations: ["google-drive", "github"],
    latestUpdate: {
      health: "on-track",
      author: "Ana",
      authorEmail: "ana@acme.dev",
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      body: "Lançamos a v2.4 com os novos primitivos ButtonGroup e InputGroup. O guia de migração está publicado.",
    },
    documents: [
      {
        id: "d1",
        title: "Tokens reference",
        source: "google-drive",
        url: "#",
        updatedAt: "2 days ago",
      },
      {
        id: "d2",
        title: "README.md",
        source: "github",
        url: "#",
        updatedAt: "Yesterday",
      },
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
        summary:
          "How tokens flow from Figma → CSS variables → component props.",
        source: "google-drive",
        updatedAt: "1 month ago",
      },
    ],
  },
  {
    id: "p_data",
    slug: "data-platform",
    name: "Plataforma de Dados",
    summary: "Warehouse, linhagem e ferramentas de analytics self-service.",
    description: "Pipelines de ELT, camada semântica e integrações de BI.",
    health: "off-track",
    priority: "high",
    status: "in-progress",
    progress: 28,
    lead: { name: "João Pereira", initials: "JP", email: "joao@acme.dev" },
    targetDate: "28/02",
    issuesCount: 31,
    integrations: ["google-drive", "github", "kanbanize", "local"],
    latestUpdate: {
      health: "off-track",
      author: "João",
      authorEmail: "joao@acme.dev",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      body: "Implantação do lineage bloqueada pela migração do warehouse. Reescopo para entregar um MVP menor até o fim do trimestre.",
    },
    documents: [
      {
        id: "d1",
        title: "Warehouse migration plan",
        source: "google-drive",
        url: "#",
        updatedAt: "3 days ago",
      },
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
    name: "Aplicativo Mobile",
    summary: "Aplicação iOS e Android voltada para clientes.",
    description: "Cliente React Native. Lança a cada duas semanas.",
    health: "no-update",
    priority: "low",
    status: "planned",
    progress: 5,
    lead: { name: "Lucas Reis", initials: "LR", email: "lucas@acme.dev" },
    targetDate: "15/03",
    issuesCount: 4,
    integrations: ["github"],
    latestUpdate: {
      health: "no-update",
      author: "Lucas",
      authorEmail: "lucas@acme.dev",
      date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      body: "Kickoff agendado para o próximo mês. Docs de discovery estão sendo coletados.",
    },
    documents: [
      {
        id: "d1",
        title: "README.md",
        source: "github",
        url: "#",
        updatedAt: "2 weeks ago",
      },
    ],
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
    name: "Plataforma de Infraestrutura",
    summary: "Kubernetes, observabilidade e experiência do desenvolvedor.",
    description: "Plataforma interna para desenvolvedores construída sobre Kubernetes.",
    health: "on-track",
    priority: "medium",
    status: "in-progress",
    progress: 88,
    lead: { name: "Renata Dias", initials: "RD", email: "renata@acme.dev" },
    targetDate: "05/12",
    issuesCount: 6,
    integrations: ["github", "kanbanize", "local"],
    latestUpdate: {
      health: "on-track",
      author: "Renata",
      authorEmail: "renata@acme.dev",
      date: new Date(Date.now() - 5 * 60 * 60 * 1000),
      body: "Stack de observabilidade totalmente migrada para OpenTelemetry. Fechando os últimos tickets de alertas.",
    },
    documents: [
      {
        id: "d1",
        title: "Runbook — incidents",
        source: "local",
        url: "#",
        updatedAt: "Yesterday",
      },
      {
        id: "d2",
        title: "README.md",
        source: "github",
        url: "#",
        updatedAt: "2 days ago",
      },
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
];
