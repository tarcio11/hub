import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import { ProjectActivityEntryEntity } from '../entities/project-activity-entry.entity';
import { ProjectArchitectureNoteEntity } from '../entities/project-architecture-note.entity';
import { ProjectDocumentEntity } from '../entities/project-document.entity';
import {
  ProjectActivityKind,
  ProjectDocumentKind,
  ProjectHealthStatus,
  ProjectIntegrationSource,
  ProjectPriority,
  ProjectStatus,
} from '../entities/project.enums';
import { slugifyProjectValue } from '../projects-slug';
import { ProjectRepositoryEntity } from '../entities/project-repository.entity';
import { ProjectEntity } from '../entities/project.entity';

const SEED_ANCHOR = new Date('2026-05-04T23:03:59.885Z');

const AUTH_SERVICE_MARKDOWN = `# Serviço de Autenticação

O **Serviço de Auth** é o componente central de identidade da plataforma. Ele emite e valida tokens JWT, gerencia sessões de usuário, controla o ciclo de vida de credenciais e expõe os fluxos OAuth 2.0 para integrações de terceiros. Todos os outros serviços delegam autenticação e autorização a ele.

> Este serviço é crítico para a plataforma. Alterações nos contratos de token ou na política de expiração exigem aprovação do tech lead e notificação prévia a todos os serviços consumidores.

## Visão geral da arquitetura

O serviço é uma aplicação NestJS standalone com PostgreSQL para persistência de usuários e sessões, Redis para cache de tokens revogados e rate limiting, e um módulo separado de eventos publicados via RabbitMQ para notificações assíncronas.

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                      Auth Service                           │
│                                                             │
│   ┌──────────┐   ┌──────────┐   ┌──────────────────────┐   │
│   │  /login  │   │ /refresh │   │  /oauth/callback/:p  │   │
│   └────┬─────┘   └────┬─────┘   └──────────┬───────────┘   │
│        │              │                     │               │
│   ┌────▼──────────────▼─────────────────────▼───────────┐  │
│   │                  AuthService (core)                  │  │
│   └────┬────────────────────────┬────────────────────────┘  │
│        │                        │                           │
│   ┌────▼───────┐         ┌──────▼────────┐                  │
│   │ PostgreSQL │         │     Redis     │                  │
│   │ (usuários) │         │ (blacklist +  │                  │
│   │            │         │  rate limit)  │                  │
│   └────────────┘         └───────────────┘                  │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Autenticação com email e senha

### POST /auth/login

Autentica um usuário com email e senha. Retorna um par \`access_token\` / \`refresh_token\`.

\`\`\`http
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@exemplo.com",
  "password": "senhaSegura123!"
}
\`\`\`

**Resposta de sucesso \`200 OK\`:**

\`\`\`json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "token_type": "Bearer",
  "expires_in": 900
}
\`\`\`

> O \`access_token\` expira em **15 minutos**. O \`refresh_token\` expira em **7 dias** e é de uso único — cada renovação gera um novo par.

**Erros comuns:**

| Status | Código | Descrição |
|--------|--------|-----------|
| \`401\` | \`INVALID_CREDENTIALS\` | Email ou senha incorretos |
| \`403\` | \`ACCOUNT_DISABLED\` | Conta suspensa ou desativada |
| \`429\` | \`RATE_LIMITED\` | Mais de 10 tentativas em 5 minutos |

### Renovação do token

\`\`\`http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
\`\`\`

> Tokens de refresh são **rotacionados a cada uso**. Se um token já usado for apresentado novamente, a família inteira é revogada imediatamente — mecanismo de detecção de roubo de sessão.

## Logout e revogação de sessão

### POST /auth/logout

Revoga o \`refresh_token\` atual e adiciona o \`access_token\` à blacklist no Redis até sua expiração natural.

\`\`\`http
POST /auth/logout
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
\`\`\`

**Resposta \`204 No Content\`** — sem corpo.

Para revogar **todas as sessões** de um usuário simultaneamente (ex: troca de senha, suspeita de comprometimento):

\`\`\`http
POST /auth/logout/all
Authorization: Bearer <token_do_usuario>
\`\`\`

Isso incrementa o campo \`token_version\` no registro do usuário. Todos os tokens emitidos com versão anterior são automaticamente rejeitados na validação.

## OAuth 2.0

O serviço suporta login social via três provedores. O fluxo é Authorization Code com PKCE.

### Provedores disponíveis

| Provedor | Identificador | Escopos solicitados |
|----------|---------------|---------------------|
| Google | \`google\` | \`openid email profile\` |
| GitHub | \`github\` | \`read:user user:email\` |
| Microsoft | \`microsoft\` | \`openid email profile\` |

### Iniciando o fluxo

\`\`\`http
GET /auth/oauth/authorize/google?redirect_uri=https://app.exemplo.com/callback
\`\`\`

O serviço gera o \`code_verifier\` e \`state\`, armazena no Redis com TTL de 10 minutos, e redireciona o browser para o provedor.

### Callback

\`\`\`http
GET /auth/oauth/callback/google?code=AUTH_CODE&state=STATE_TOKEN
\`\`\`

Após validar o \`state\` e trocar o \`code\` por tokens com o provedor, o serviço:

1. Busca ou cria o usuário pelo email retornado
2. Vincula a identidade OAuth ao usuário (tabela \`oauth_identities\`)
3. Emite o par \`access_token\` / \`refresh_token\` da plataforma
4. Redireciona para o \`redirect_uri\` com os tokens como query params fragmentados

> Nunca retorne tokens sensíveis como query params em produção se o redirect_uri for uma URL pública. Use o fluxo de \`code\` intermediário ou cookies HttpOnly.

## Estrutura do JWT

O \`access_token\` é um JWT assinado com RS256 (chave privada em variável de ambiente \`JWT_PRIVATE_KEY\`).

\`\`\`json
{
  "sub": "usr_01hx3k9p2q7r8s4t5u6v7w8x9y",
  "email": "usuario@exemplo.com",
  "roles": ["member"],
  "org_id": "org_01hx3k9p2q7r8s4t5u6v7w8x9y",
  "token_version": 3,
  "iat": 1746188000,
  "exp": 1746188900,
  "iss": "auth.perssua.internal"
}
\`\`\`

### Validação em outros serviços

Outros serviços devem validar o token usando a **chave pública** disponível em:

\`\`\`
GET /auth/.well-known/jwks.json
\`\`\`

> Nunca valide tokens com a chave privada. Nunca copie a chave privada para outros serviços. Use sempre o endpoint JWKS para rotação automática de chaves.

\`\`\`ts
// Exemplo com jose (Node.js)
import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL('https://auth.perssua.internal/.well-known/jwks.json')
)

const { payload } = await jwtVerify(token, JWKS, {
  issuer: 'auth.perssua.internal',
})
\`\`\`

## Gerenciamento de senhas

### Requisitos de força

As senhas são validadas com \`zxcvbn\` antes de serem aceitas. A pontuação mínima é **3** (de 4). Requisitos mínimos:

- Pelo menos 10 caracteres
- Pelo menos 1 letra maiúscula
- Pelo menos 1 número ou símbolo
- Não pode ser igual às 5 últimas senhas usadas

### Redefinição de senha

\`\`\`http
POST /auth/password/forgot
Content-Type: application/json

{ "email": "usuario@exemplo.com" }
\`\`\`

Sempre retorna \`200 OK\` independente de o email existir — evita enumeração de usuários.

O link enviado por email contém um token opaco com TTL de **1 hora**. Após o uso, é invalidado imediatamente.

\`\`\`http
POST /auth/password/reset
Content-Type: application/json

{
  "token": "a1b2c3d4e5f6...",
  "new_password": "novaSenhaForte456!",
  "confirm_password": "novaSenhaForte456!"
}
\`\`\`

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| \`DATABASE_URL\` | ✅ | Connection string PostgreSQL |
| \`REDIS_URL\` | ✅ | URL Redis (ex: \`redis://localhost:6379\`) |
| \`JWT_PRIVATE_KEY\` | ✅ | Chave privada RS256 em formato PEM |
| \`JWT_PUBLIC_KEY\` | ✅ | Chave pública RS256 correspondente |
| \`ACCESS_TOKEN_TTL\` | — | Padrão: \`900\` (15 min, em segundos) |
| \`REFRESH_TOKEN_TTL\` | — | Padrão: \`604800\` (7 dias, em segundos) |
| \`GOOGLE_CLIENT_ID\` | — | Necessário para OAuth Google |
| \`GOOGLE_CLIENT_SECRET\` | — | Necessário para OAuth Google |
| \`GITHUB_CLIENT_ID\` | — | Necessário para OAuth GitHub |
| \`GITHUB_CLIENT_SECRET\` | — | Necessário para OAuth GitHub |
| \`SMTP_URL\` | ✅ | URL do servidor SMTP para emails transacionais |
| \`APP_BASE_URL\` | ✅ | URL base da aplicação (usado nos links de email) |

## Rodando localmente

\`\`\`bash
# 1. Suba as dependências via Docker Compose
docker compose up -d postgres redis

# 2. Instale dependências
pnpm install

# 3. Rode as migrations
pnpm migration:run

# 4. Inicie em modo desenvolvimento
pnpm dev
\`\`\`

O serviço estará disponível em \`http://localhost:4001\`.

> Para gerar um par de chaves RS256 para desenvolvimento local: \`openssl genrsa -out private.pem 2048 && openssl rsa -in private.pem -pubout -out public.pem\`

## Testes

\`\`\`bash
# Unitários
pnpm test

# Integração (requer Postgres + Redis via Docker)
pnpm test:e2e

# Cobertura
pnpm test:cov
\`\`\`

A cobertura mínima exigida no CI é **80%** para branches e funções. O pipeline falha abaixo desse limiar.

## FAQ

**Posso usar o \`access_token\` como \`refresh_token\`?** Não. São tokens com estruturas e TTLs diferentes. O \`access_token\` não contém os dados necessários para renovação segura.

**O que acontece se o Redis ficar indisponível?** A validação de tokens ainda funciona (a assinatura JWT é verificada localmente). O que falha é a checagem da blacklist — nesse caso o serviço rejeita todas as requisições por segurança (fail-closed).

**Como rotacionar as chaves JWT sem downtime?** Publique a nova chave pública no JWKS antes de começar a assinar com a nova chave privada. Os serviços consumidores buscam o JWKS com cache de 1 hora — aguarde esse período antes de remover a chave antiga.`;

type SeedProjectInput = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  health: ProjectHealthStatus;
  priority: ProjectPriority;
  status: ProjectStatus;
  progress: number;
  lead: {
    name: string;
    initials: string;
    email: string;
  };
  targetDate: string | null;
  issuesCount: number;
  integrations: ProjectIntegrationSource[];
  latestUpdate: {
    health: ProjectHealthStatus;
    author: string;
    authorEmail: string;
    occurredAt: Date;
    body: string;
  };
  documents: Array<{
    id: string;
    title: string;
    source: ProjectIntegrationSource;
    updatedAt: string;
    author?: string;
  }>;
  markdownContent?: string;
  repositories: Array<{
    id: string;
    org: string;
    name: string;
    description: string;
    stars: number;
    openPrs: number;
    defaultBranch: string;
  }>;
  architectureNotes: Array<{
    id: string;
    title: string;
    summary: string;
    source: ProjectIntegrationSource;
    updatedAt: string;
  }>;
};

const PROJECTS_SEED: SeedProjectInput[] = [
  {
    id: 'p_auth',
    slug: 'auth-service',
    name: 'Servico de Auth',
    summary:
      'Gerenciamento centralizado de identidade e acesso para todos os produtos internos.',
    description:
      'O Servico de Auth e a fonte unica da verdade para identidade, sessoes e permissoes em toda a nossa suite de produtos. Expoe endpoints OAuth 2.1 + OIDC e uma pequena API de administracao para gerenciar tenants.',
    health: ProjectHealthStatus.OnTrack,
    priority: ProjectPriority.High,
    status: ProjectStatus.InProgress,
    progress: 64,
    lead: {
      name: 'Tarcio Almeida',
      initials: 'TA',
      email: 'tarcio_x@hotmail.com',
    },
    targetDate: '18/12',
    issuesCount: 12,
    integrations: [
      ProjectIntegrationSource.GoogleDrive,
      ProjectIntegrationSource.GitHub,
      ProjectIntegrationSource.Kanbanize,
    ],
    latestUpdate: {
      health: ProjectHealthStatus.OnTrack,
      author: 'Tarcio',
      authorEmail: 'tarcio_x@hotmail.com',
      occurredAt: minutesAgo(3),
      body:
        'Conclui o plano de migracao SSO e revisei o cronograma de implantacao com o time de plataforma. Deploys em staging ocorrem esta semana.',
    },
    documents: [
      {
        id: 'd1',
        title: 'Auth Service - RFC 014 (SSO Migration)',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '2 days ago',
        author: 'Tarcio',
      },
      {
        id: 'd2',
        title: 'OIDC client onboarding checklist',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '5 days ago',
        author: 'Maria',
      },
      {
        id: 'd3',
        title: 'README.md',
        source: ProjectIntegrationSource.GitHub,
        updatedAt: '1 day ago',
        author: 'platform-bot',
      },
      {
        id: 'd4',
        title: 'Threat model - sessions',
        source: ProjectIntegrationSource.Local,
        updatedAt: '3 weeks ago',
      },
    ],
    markdownContent: AUTH_SERVICE_MARKDOWN,
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'auth-service',
        description: 'Core identity service. Issues OAuth 2.1 / OIDC tokens.',
        stars: 42,
        openPrs: 4,
        defaultBranch: 'main',
      },
      {
        id: 'r2',
        org: 'acme',
        name: 'auth-sdk-js',
        description: 'TypeScript client for the Auth Service.',
        stars: 18,
        openPrs: 1,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [
      {
        id: 'a1',
        title: 'System diagram - token issuance flow',
        summary:
          'End-to-end flow from client redirect to token issuance, including refresh strategy.',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '1 week ago',
      },
      {
        id: 'a2',
        title: 'Data model - tenants & memberships',
        summary:
          'Tables, RLS policies, and migration order for tenant isolation.',
        source: ProjectIntegrationSource.Local,
        updatedAt: '2 weeks ago',
      },
    ],
  },
  {
    id: 'p_billing',
    slug: 'billing-api',
    name: 'API de Faturamento',
    summary:
      'Medicao de uso, faturamento e sincronizacao com Stripe para a plataforma.',
    description:
      'A API de Faturamento consome eventos de uso, agrega-os e gera faturas. E o contrato entre a engenharia de produto e as financas.',
    health: ProjectHealthStatus.AtRisk,
    priority: ProjectPriority.Urgent,
    status: ProjectStatus.InProgress,
    progress: 42,
    lead: {
      name: 'Maria Silva',
      initials: 'MS',
      email: 'maria@acme.dev',
    },
    targetDate: '30/11',
    issuesCount: 23,
    integrations: [
      ProjectIntegrationSource.GitHub,
      ProjectIntegrationSource.Kanbanize,
      ProjectIntegrationSource.Local,
    ],
    latestUpdate: {
      health: ProjectHealthStatus.AtRisk,
      author: 'Maria',
      authorEmail: 'maria@acme.dev',
      occurredAt: hoursAgo(1),
      body:
        'A deduplicacao de webhooks do Stripe esta demorando mais do que o esperado - adicionando uma camada de idempotencia neste sprint para desbloquear o faturamento.',
    },
    documents: [
      {
        id: 'd1',
        title: 'Invoicing spec v3',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: 'Yesterday',
      },
      {
        id: 'd2',
        title: 'README.md',
        source: ProjectIntegrationSource.GitHub,
        updatedAt: '3 days ago',
      },
      {
        id: 'd3',
        title: 'Stripe sync runbook',
        source: ProjectIntegrationSource.Local,
        updatedAt: '1 week ago',
      },
    ],
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'billing-api',
        description: 'Metering, aggregation, and invoice generation.',
        stars: 12,
        openPrs: 7,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [
      {
        id: 'a1',
        title: 'Event ingestion pipeline',
        summary: 'Kafka topics, partition strategy, and retention windows.',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '4 days ago',
      },
    ],
  },
  {
    id: 'p_design',
    slug: 'design-system',
    name: 'Design System',
    summary:
      'Componentes compartilhados, tokens e padroes para todas as superficies de produto.',
    description:
      'Um pacote versionado de componentes React, tokens de design e bibliotecas do Figma. Mantido pelo time de Plataforma UX.',
    health: ProjectHealthStatus.OnTrack,
    priority: ProjectPriority.Medium,
    status: ProjectStatus.InProgress,
    progress: 78,
    lead: {
      name: 'Ana Costa',
      initials: 'AC',
      email: 'ana@acme.dev',
    },
    targetDate: '10/01',
    issuesCount: 9,
    integrations: [
      ProjectIntegrationSource.GoogleDrive,
      ProjectIntegrationSource.GitHub,
    ],
    latestUpdate: {
      health: ProjectHealthStatus.OnTrack,
      author: 'Ana',
      authorEmail: 'ana@acme.dev',
      occurredAt: daysAgo(1),
      body:
        'Lancamos a v2.4 com os novos primitivos ButtonGroup e InputGroup. O guia de migracao esta publicado.',
    },
    documents: [
      {
        id: 'd1',
        title: 'Tokens reference',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '2 days ago',
      },
      {
        id: 'd2',
        title: 'README.md',
        source: ProjectIntegrationSource.GitHub,
        updatedAt: 'Yesterday',
      },
    ],
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'design-system',
        description: 'React component library + tokens.',
        stars: 134,
        openPrs: 2,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [
      {
        id: 'a1',
        title: 'Theming architecture',
        summary:
          'How tokens flow from Figma -> CSS variables -> component props.',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '1 month ago',
      },
    ],
  },
  {
    id: 'p_data',
    slug: 'data-platform',
    name: 'Plataforma de Dados',
    summary: 'Warehouse, linhagem e ferramentas de analytics self-service.',
    description: 'Pipelines de ELT, camada semantica e integracoes de BI.',
    health: ProjectHealthStatus.OffTrack,
    priority: ProjectPriority.High,
    status: ProjectStatus.InProgress,
    progress: 28,
    lead: {
      name: 'Joao Pereira',
      initials: 'JP',
      email: 'joao@acme.dev',
    },
    targetDate: '28/02',
    issuesCount: 31,
    integrations: [
      ProjectIntegrationSource.GoogleDrive,
      ProjectIntegrationSource.GitHub,
      ProjectIntegrationSource.Kanbanize,
      ProjectIntegrationSource.Local,
    ],
    latestUpdate: {
      health: ProjectHealthStatus.OffTrack,
      author: 'Joao',
      authorEmail: 'joao@acme.dev',
      occurredAt: daysAgo(2),
      body:
        'Implantacao do lineage bloqueada pela migracao do warehouse. Reescopo para entregar um MVP menor ate o fim do trimestre.',
    },
    documents: [
      {
        id: 'd1',
        title: 'Warehouse migration plan',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '3 days ago',
      },
    ],
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'data-platform',
        description: 'dbt models + lineage graph.',
        stars: 7,
        openPrs: 11,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [
      {
        id: 'a1',
        title: 'Semantic layer overview',
        summary: 'How metrics are defined, versioned and consumed.',
        source: ProjectIntegrationSource.Local,
        updatedAt: '2 weeks ago',
      },
    ],
  },
  {
    id: 'p_mobile',
    slug: 'mobile-app',
    name: 'Aplicativo Mobile',
    summary: 'Aplicacao iOS e Android voltada para clientes.',
    description: 'Cliente React Native. Lanca a cada duas semanas.',
    health: ProjectHealthStatus.NoUpdate,
    priority: ProjectPriority.Low,
    status: ProjectStatus.Planned,
    progress: 5,
    lead: {
      name: 'Lucas Reis',
      initials: 'LR',
      email: 'lucas@acme.dev',
    },
    targetDate: '15/03',
    issuesCount: 4,
    integrations: [ProjectIntegrationSource.GitHub],
    latestUpdate: {
      health: ProjectHealthStatus.NoUpdate,
      author: 'Lucas',
      authorEmail: 'lucas@acme.dev',
      occurredAt: daysAgo(14),
      body:
        'Kickoff agendado para o proximo mes. Docs de discovery estao sendo coletados.',
    },
    documents: [
      {
        id: 'd1',
        title: 'README.md',
        source: ProjectIntegrationSource.GitHub,
        updatedAt: '2 weeks ago',
      },
    ],
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'mobile-app',
        description: 'React Native + Expo client.',
        stars: 22,
        openPrs: 0,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [],
  },
  {
    id: 'p_infra',
    slug: 'infra-platform',
    name: 'Plataforma de Infraestrutura',
    summary:
      'Kubernetes, observabilidade e experiencia do desenvolvedor.',
    description:
      'Plataforma interna para desenvolvedores construida sobre Kubernetes.',
    health: ProjectHealthStatus.OnTrack,
    priority: ProjectPriority.Medium,
    status: ProjectStatus.InProgress,
    progress: 88,
    lead: {
      name: 'Renata Dias',
      initials: 'RD',
      email: 'renata@acme.dev',
    },
    targetDate: '05/12',
    issuesCount: 6,
    integrations: [
      ProjectIntegrationSource.GitHub,
      ProjectIntegrationSource.Kanbanize,
      ProjectIntegrationSource.Local,
    ],
    latestUpdate: {
      health: ProjectHealthStatus.OnTrack,
      author: 'Renata',
      authorEmail: 'renata@acme.dev',
      occurredAt: hoursAgo(5),
      body:
        'Stack de observabilidade totalmente migrada para OpenTelemetry. Fechando os ultimos tickets de alertas.',
    },
    documents: [
      {
        id: 'd1',
        title: 'Runbook - incidents',
        source: ProjectIntegrationSource.Local,
        updatedAt: 'Yesterday',
      },
      {
        id: 'd2',
        title: 'README.md',
        source: ProjectIntegrationSource.GitHub,
        updatedAt: '2 days ago',
      },
    ],
    repositories: [
      {
        id: 'r1',
        org: 'acme',
        name: 'infra-platform',
        description: 'Terraform + Helm charts for the IDP.',
        stars: 9,
        openPrs: 3,
        defaultBranch: 'main',
      },
    ],
    architectureNotes: [
      {
        id: 'a1',
        title: 'Cluster topology',
        summary: 'Multi-region cluster layout and failover strategy.',
        source: ProjectIntegrationSource.GoogleDrive,
        updatedAt: '1 week ago',
      },
    ],
  },
];

type SeedPayload = {
  projects: ProjectEntity[];
  activityEntries: ProjectActivityEntryEntity[];
  documents: ProjectDocumentEntity[];
  repositories: ProjectRepositoryEntity[];
  architectureNotes: ProjectArchitectureNoteEntity[];
};

export function buildProjectsSeedPayload(): SeedPayload {
  const payload: SeedPayload = {
    projects: [],
    activityEntries: [],
    documents: [],
    repositories: [],
    architectureNotes: [],
  };

  for (const project of PROJECTS_SEED) {
    const projectId = stableUuid(`project:${project.slug}`);

    payload.projects.push({
      id: projectId,
      slug: project.slug,
      name: project.name,
      summary: project.summary,
      description: project.description,
      health: project.health,
      priority: project.priority,
      status: project.status,
      progress: project.progress,
      leadName: project.lead.name,
      leadInitials: project.lead.initials,
      leadEmail: project.lead.email,
      targetDate: inferTargetDate(project.targetDate),
      issuesCount: project.issuesCount,
      integrations: project.integrations,
      createdAt: daysAgo(30),
      updatedAt: project.latestUpdate.occurredAt,
    } as ProjectEntity);

    payload.activityEntries.push({
      id: stableUuid(`project:${project.slug}:activity:latest`),
      projectId,
      kind: ProjectActivityKind.Update,
      body: project.latestUpdate.body,
      healthSnapshot: project.latestUpdate.health,
      authorName: project.latestUpdate.author,
      authorEmail: project.latestUpdate.authorEmail,
      occurredAt: project.latestUpdate.occurredAt,
      createdAt: project.latestUpdate.occurredAt,
      updatedAt: project.latestUpdate.occurredAt,
    } as ProjectActivityEntryEntity);

    if (project.markdownContent) {
      const markdownUpdatedAt = daysAgo(1);

      payload.documents.push({
        id: stableUuid(`project:${project.slug}:document:markdown`),
        projectId,
        title: `${project.name} - documentation`,
        kind: ProjectDocumentKind.Markdown,
        source: ProjectIntegrationSource.Local,
        url: buildDocumentUrl(project.slug, ProjectIntegrationSource.Local, 'documentation'),
        content: project.markdownContent,
        storageKey: null,
        mimeType: 'text/markdown',
        author: project.lead.name,
        sourceUpdatedAt: markdownUpdatedAt,
        createdAt: markdownUpdatedAt,
        updatedAt: markdownUpdatedAt,
      } as ProjectDocumentEntity);
    }

    for (const document of project.documents) {
      const sourceUpdatedAt = relativeDate(document.updatedAt);

      payload.documents.push({
        id: stableUuid(`project:${project.slug}:document:${document.id}`),
        projectId,
        title: document.title,
        kind: ProjectDocumentKind.Reference,
        source: document.source,
        url: buildDocumentUrl(project.slug, document.source, document.title),
        content: null,
        storageKey: null,
        mimeType: null,
        author: document.author ?? null,
        sourceUpdatedAt,
        createdAt: sourceUpdatedAt,
        updatedAt: sourceUpdatedAt,
      } as ProjectDocumentEntity);
    }

    for (const repository of project.repositories) {
      payload.repositories.push({
        id: stableUuid(`project:${project.slug}:repository:${repository.id}`),
        projectId,
        org: repository.org,
        name: repository.name,
        description: repository.description,
        stars: repository.stars,
        openPrs: repository.openPrs,
        defaultBranch: repository.defaultBranch,
        url: `https://github.com/${repository.org}/${repository.name}`,
        lastSyncedAt: project.latestUpdate.occurredAt,
        createdAt: project.latestUpdate.occurredAt,
        updatedAt: project.latestUpdate.occurredAt,
      } as ProjectRepositoryEntity);
    }

    for (const architectureNote of project.architectureNotes) {
      const sourceUpdatedAt = relativeDate(architectureNote.updatedAt);

      payload.architectureNotes.push({
        id: stableUuid(`project:${project.slug}:architecture:${architectureNote.id}`),
        projectId,
        title: architectureNote.title,
        summary: architectureNote.summary,
        source: architectureNote.source,
        sourceUpdatedAt,
        createdAt: sourceUpdatedAt,
        updatedAt: sourceUpdatedAt,
      } as ProjectArchitectureNoteEntity);
    }
  }

  return payload;
}

export async function seedProjectsData(dataSource: DataSource): Promise<void> {
  const payload = buildProjectsSeedPayload();

  await dataSource.transaction(async (manager) => {
    await manager.insert(ProjectEntity, payload.projects);
    await manager.insert(ProjectActivityEntryEntity, payload.activityEntries);
    await manager.insert(ProjectDocumentEntity, payload.documents);
    await manager.insert(ProjectRepositoryEntity, payload.repositories);
    await manager.insert(ProjectArchitectureNoteEntity, payload.architectureNotes);
  });
}

function stableUuid(key: string): string {
  const hash = createHash('md5').update(key).digest('hex');

  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(
    12,
    16,
  )}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
}

function inferTargetDate(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const [day, month] = value.split('/').map((segment) => Number.parseInt(segment, 10));
  const anchorYear = SEED_ANCHOR.getUTCFullYear();
  const anchorMonth = SEED_ANCHOR.getUTCMonth() + 1;
  const anchorDay = SEED_ANCHOR.getUTCDate();
  const year =
    month < anchorMonth || (month === anchorMonth && day < anchorDay)
      ? anchorYear + 1
      : anchorYear;

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
    2,
    '0',
  )}`;
}

function buildDocumentUrl(
  projectSlug: string,
  source: ProjectIntegrationSource,
  title: string,
): string {
  const path = slugifyProjectValue(title);

  if (source === ProjectIntegrationSource.GitHub) {
    return `https://github.com/acme/${projectSlug}/blob/main/${path}`;
  }

  if (source === ProjectIntegrationSource.GoogleDrive) {
    return `https://drive.google.com/file/d/${projectSlug}-${path}`;
  }

  if (source === ProjectIntegrationSource.Kanbanize) {
    return `https://kanbanize.perssua.internal/projects/${projectSlug}/${path}`;
  }

  return `https://docs.perssua.internal/projects/${projectSlug}/${path}`;
}

function relativeDate(label: string): Date {
  const normalized = label.toLowerCase();

  if (normalized === 'yesterday') {
    return daysAgo(1);
  }

  const daysMatch = normalized.match(/^(\d+)\s+day[s]?\s+ago$/);
  if (daysMatch) {
    return daysAgo(Number.parseInt(daysMatch[1], 10));
  }

  const weeksMatch = normalized.match(/^(\d+)\s+week[s]?\s+ago$/);
  if (weeksMatch) {
    return daysAgo(Number.parseInt(weeksMatch[1], 10) * 7);
  }

  const monthsMatch = normalized.match(/^(\d+)\s+month[s]?\s+ago$/);
  if (monthsMatch) {
    return daysAgo(Number.parseInt(monthsMatch[1], 10) * 30);
  }

  throw new Error(`Unsupported relative date label: ${label}`);
}

function minutesAgo(minutes: number): Date {
  return new Date(SEED_ANCHOR.getTime() - minutes * 60 * 1000);
}

function hoursAgo(hours: number): Date {
  return new Date(SEED_ANCHOR.getTime() - hours * 60 * 60 * 1000);
}

function daysAgo(days: number): Date {
  return new Date(SEED_ANCHOR.getTime() - days * 24 * 60 * 60 * 1000);
}
