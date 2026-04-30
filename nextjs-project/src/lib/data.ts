import { cache } from "react";
import type { SearchResult, Section, SubItem } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

export const MOCK_SECTIONS: Section[] = [
  {
    id: "1",
    slug: "engineering",
    name: "Engenharia",
    description:
      "Arquitetura do sistema, decisões técnicas, guias de desenvolvimento e boas práticas da equipe de engenharia.",
    color: "#5E6AD2",
    status: "active",
    displayOrder: 1,
    subItemCount: 12,
    subItemsCount: { documents: 9, links: 3 },
  },
  {
    id: "2",
    slug: "product",
    name: "Produto",
    description:
      "Roadmap, PRDs, decisões de produto e documentação de features do time de produto.",
    color: "#10B981",
    status: "active",
    displayOrder: 2,
    subItemCount: 8,
    subItemsCount: { documents: 6, links: 2 },
  },
  {
    id: "3",
    slug: "design",
    name: "Design",
    description:
      "Design system, guias de UI/UX, tokens, componentes e decisões visuais da equipe.",
    color: "#F59E0B",
    status: "active",
    displayOrder: 3,
    subItemCount: 6,
    subItemsCount: { documents: 4, links: 2 },
  },
  {
    id: "4",
    slug: "operations",
    name: "Operações",
    description:
      "Processos internos, runbooks, on-call, incidentes e documentação de infraestrutura.",
    color: "#EF4444",
    status: "active",
    displayOrder: 4,
    subItemCount: 9,
    subItemsCount: { documents: 6, links: 3 },
  },
  {
    id: "5",
    slug: "people",
    name: "Pessoas",
    description:
      "Cultura, valores, onboarding, políticas internas e documentação de RH.",
    color: "#8B5CF6",
    status: "active",
    displayOrder: 5,
    subItemCount: 5,
    subItemsCount: { documents: 4, links: 1 },
  },
  {
    id: "6",
    slug: "data",
    name: "Dados",
    description:
      "Schemas, data pipelines, analytics, guias de SQL e boas práticas de dados.",
    color: "#06B6D4",
    status: "active",
    displayOrder: 6,
    subItemCount: 7,
    subItemsCount: { documents: 5, links: 2 },
  },
  {
    id: "7",
    slug: "security",
    name: "Segurança",
    description:
      "Políticas de segurança, guias de compliance, gestão de acessos e boas práticas.",
    color: "#F97316",
    status: "inactive",
    displayOrder: 7,
    subItemCount: 3,
    subItemsCount: { documents: 2, links: 1 },
  },
];

export const getSections = cache(async (): Promise<Section[]> => {
  if (!API_BASE) {
    return MOCK_SECTIONS;
  }

  try {
    const res = await fetch(`${API_BASE}/sections`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }

    return res.json() as Promise<Section[]>;
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[data] API unavailable, using mock data:", err);
      return MOCK_SECTIONS;
    }
    throw new Error("Falha ao carregar as seções");
  }
});

export const getActiveSections = cache(async (): Promise<Section[]> => {
  const sections = await getSections();
  return sections
    .filter((s) => s.status === "active")
    .sort((a, b) => a.displayOrder - b.displayOrder);
});

export const getSectionBySlug = cache(
  async (slug: string): Promise<Section | null> => {
    if (!API_BASE) {
      return MOCK_SECTIONS.find((s) => s.slug === slug) ?? null;
    }

    try {
      const res = await fetch(`${API_BASE}/sections/${slug}`, {
        next: { revalidate: 60 },
      });

      if (res.status === 404) return null;

      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }

      return res.json() as Promise<Section>;
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[data] API unavailable, using mock data:", err);
        return MOCK_SECTIONS.find((s) => s.slug === slug) ?? null;
      }
      throw new Error("Falha ao carregar a seção");
    }
  },
);

const MOCK_SUB_ITEMS: SubItem[] = [
  // ─── Engenharia (id: '1') — showcase: 3 grupos, 3 docs + 4 links ───────────
  {
    id: "sub-1",
    sectionId: "1",
    title: "Guia de Arquitetura do Sistema",
    type: "document",
    group: "Documentação",
    displayOrder: 1,
    status: "active",
    content: `# Arquitetura do Sistema

Nossa arquitetura segue os princípios de **Clean Architecture** com separação clara entre camadas de domínio, aplicação e infraestrutura.

## Camadas Principais

### 1. Camada de Domínio
Contém as entidades de negócio e regras puras, sem dependências externas.

### 2. Camada de Aplicação
Casos de uso e orquestradores de serviços. Depende apenas do domínio.

### 3. Camada de Infraestrutura
Implementações concretas: banco de dados, APIs externas, filas.

## Decisões Técnicas

- **Banco de dados**: PostgreSQL com TypeORM para ORM
- **Cache**: Redis para sessões e cache de respostas
- **Mensageria**: RabbitMQ para filas assíncronas

## Exemplo de Código

\`\`\`typescript
// Domain entity
export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    private _name: string,
  ) {}

  get name() { return this._name; }

  rename(newName: string): void {
    if (!newName.trim()) throw new Error('Name cannot be empty');
    this._name = newName;
  }
}
\`\`\`

> **Nota**: Evite injetar serviços de infraestrutura diretamente nas entidades. Use interfaces e repositórios.`,
  },
  {
    id: "sub-2",
    sectionId: "1",
    title: "Boas Práticas de Code Review",
    type: "document",
    group: "Documentação",
    displayOrder: 2,
    status: "active",
    content: `# Boas Práticas de Code Review

## O que verificar

1. **Correção**: O código faz o que deveria fazer?
2. **Legibilidade**: Outro dev consegue entender sem explicação?
3. **Testabilidade**: Existem testes cobrindo os casos principais?
4. **Performance**: Há consultas N+1 ou algoritmos ineficientes?

## O que evitar

- Comentários subjetivos sobre estilo pessoal
- Bloqueios por bikeshedding (debates triviais de formatação)
- Reviews superficiais sem ler a lógica de negócio

## SLAs de Review

| Tamanho do PR | Prazo máximo |
|---------------|-------------|
| Pequeno (< 200 linhas) | 4 horas |
| Médio (200–500 linhas) | 1 dia útil |
| Grande (> 500 linhas) | 2 dias úteis |

## Lembre-se

> Um bom code review é uma conversa, não um julgamento.`,
  },
  {
    id: "sub-eng-3",
    sectionId: "1",
    title: "Padrões de API REST",
    type: "document",
    group: "Documentação",
    displayOrder: 3,
    status: "active",
    content: `# Padrões de API REST

## Convenções de Naming

- Substantivos no plural para recursos: \`/users\`, \`/orders\`
- Snake_case para query params: \`?page_size=20\`
- camelCase para JSON bodies: \`{ "userId": "123" }\`

## Códigos HTTP

| Código | Quando usar |
|--------|------------|
| 200 | GET, PUT, PATCH bem-sucedidos |
| 201 | POST que criou um recurso |
| 204 | DELETE bem-sucedido |
| 400 | Validação falhou |
| 401 | Não autenticado |
| 403 | Não autorizado |
| 404 | Recurso não encontrado |
| 409 | Conflito (ex: email duplicado) |
| 422 | Entidade não processável |
| 500 | Erro interno |

## Paginação

\`\`\`json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 143,
    "totalPages": 8
  }
}
\`\`\`

## Erros

\`\`\`json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "O campo email é obrigatório",
    "field": "email"
  }
}
\`\`\``,
  },
  {
    id: "sub-eng-4",
    sectionId: "1",
    title: "backend-api — repositório principal",
    type: "external_link",
    group: "Repositórios",
    displayOrder: 4,
    status: "active",
    url: "https://github.com/example/backend-api",
  },
  {
    id: "sub-3",
    sectionId: "1",
    title: "Design Patterns for Humans",
    type: "external_link",
    group: "Repositórios",
    displayOrder: 5,
    status: "active",
    url: "https://github.com/kamranahmedse/design-patterns-for-humans",
  },
  {
    id: "sub-eng-5",
    sectionId: "1",
    title: "Conventional Commits",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 6,
    status: "active",
    url: "https://conventionalcommits.org",
  },
  {
    id: "sub-eng-6",
    sectionId: "1",
    title: "Architecture Decision Records (ADR)",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 7,
    status: "active",
    url: "https://adr.github.io",
  },

  // ─── Produto (id: '2') ────────────────────────────────────────────────────
  {
    id: "sub-4",
    sectionId: "2",
    title: "Roadmap Q1 2025",
    type: "document",
    group: "Documentação",
    displayOrder: 1,
    status: "active",
    content: `# Roadmap Q1 2025

## Objetivos do Trimestre

Aumentar a retenção de usuários em **15%** e reduzir o churn mensal para abaixo de **3%**.

## Iniciativas

### 🚀 Features Prioritárias

1. **Onboarding Redesign** — Novo fluxo de ativação com steps guiados
2. **Notificações em Tempo Real** — WebSocket para updates instantâneos
3. **Dashboard Analytics** — Painel de métricas para admins

### 🔧 Dívida Técnica

- Migração para Next.js App Router (em andamento)
- Refatoração do sistema de autenticação

## Métricas de Sucesso

- DAU/MAU ratio ≥ 0.35
- Time-to-value ≤ 3 minutos no onboarding
- NPS ≥ 45`,
  },
  {
    id: "sub-10",
    sectionId: "2",
    title: "Roadmap Q1 2025",
    type: "document",
    group: "Projeto",
    displayOrder: 1,
    status: "active",
    content: `# Roadmap Q1 2025

## Objetivos do Trimestre

Aumentar a retenção de usuários em **15%** e reduzir o churn mensal para abaixo de **3%**.

## Iniciativas

### 🚀 Features Prioritárias

1. **Onboarding Redesign** — Novo fluxo de ativação com steps guiados
2. **Notificações em Tempo Real** — WebSocket para updates instantâneos
3. **Dashboard Analytics** — Painel de métricas para admins

### 🔧 Dívida Técnica

- Migração para Next.js App Router (em andamento)
- Refatoração do sistema de autenticação

## Métricas de Sucesso

- DAU/MAU ratio ≥ 0.35
- Time-to-value ≤ 3 minutos no onboarding
- NPS ≥ 45`,
  },
  {
    id: "sub-5",
    sectionId: "2",
    title: "PRD: Sistema de Notificações",
    type: "document",
    group: "Documentação",
    displayOrder: 2,
    status: "active",
    content: `# PRD: Sistema de Notificações

## Problema

Usuários perdem atualizações importantes por depender exclusivamente de email. A taxa de abertura de emails é de apenas 22%.

## Solução Proposta

Implementar notificações in-app com suporte a push notifications no mobile.

## Casos de Uso

1. Novo comentário em um documento que você editou
2. Alguém menciona você com \`@username\`
3. Uma seção que você segue recebe novo conteúdo

## Critérios de Aceitação

- [ ] Notificações aparecem em até 2 segundos após o evento
- [ ] Badge de contador no ícone do sino
- [ ] Central de notificações com histórico de 30 dias
- [ ] Configurações de preferência por categoria

## Fora do Escopo

- Push notifications mobile (próxima fase)
- Notificações por SMS`,
  },
  {
    id: "sub-prod-3",
    sectionId: "2",
    title: "Linear — Roadmap & Issues",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 3,
    status: "active",
    url: "https://linear.app",
  },
  {
    id: "sub-prod-4",
    sectionId: "2",
    title: "Notion — Product Wiki",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 4,
    status: "active",
    url: "https://notion.so",
  },

  // ─── Design (id: '3') ──────────────────────────────────────────────────────
  {
    id: "sub-6",
    sectionId: "3",
    title: "Design System — Team Hub v1.0",
    type: "document",
    group: "Documentação",
    displayOrder: 1,
    status: "active",
    content: `# Design System — Team Hub v1.0

## Fundamentos

### Paleta de Cores

Utilizamos tokens semânticos com base no propósito, não na aparência:

| Token | Valor | Uso |
|-------|-------|-----|
| \`color-bg-canvas\` | \`#F8F9FB\` | Fundo geral da aplicação |
| \`color-bg-default\` | \`#FFFFFF\` | Cards e superfícies padrão |
| \`color-text-primary\` | \`#111827\` | Texto principal |
| \`color-brand-500\` | \`#5E6AD2\` | Ações primárias, links |

### Tipografia

Usamos **Inter** para UI e **JetBrains Mono** para código.

\`\`\`css
/* Escala tipográfica */
--text-xs:   11px
--text-sm:   12px
--text-base: 14px (base)
--text-lg:   16px
--text-xl:   20px
--text-2xl:  24px
\`\`\`

## Princípios de Design

> **Clareza antes de estética.** Cada decisão visual deve servir a uma função.`,
  },
  {
    id: "sub-7",
    sectionId: "3",
    title: "Figma — Design System Oficial",
    type: "external_link",
    group: "Design",
    displayOrder: 2,
    status: "active",
    url: "https://figma.com",
  },
  {
    id: "sub-des-3",
    sectionId: "3",
    title: "Storybook — Componentes",
    type: "external_link",
    group: "Design",
    displayOrder: 3,
    status: "active",
    url: "https://storybook.js.org",
  },

  // ─── Operações (id: '4') ───────────────────────────────────────────────────
  {
    id: "sub-8",
    sectionId: "4",
    title: "Runbook: Incidente de Produção",
    type: "document",
    group: "Documentação",
    displayOrder: 1,
    status: "active",
    content: `# Runbook: Incidente de Produção

## Severidades

| Nível | Impacto | SLA de Resposta |
|-------|---------|-----------------|
| P0 | Sistema fora do ar | 15 minutos |
| P1 | Feature crítica quebrada | 1 hora |
| P2 | Degradação de performance | 4 horas |
| P3 | Bug sem impacto crítico | 1 dia útil |

## Passos para P0/P1

1. **Abrir bridge de incidente** no Slack (#incidents)
2. **Designar Incident Commander**
3. **Comunicar stakeholders** via template de status
4. **Mitigar primeiro, investigar depois**
5. **Post-mortem em até 48h** após resolução

## Comandos Úteis

\`\`\`bash
# Ver logs de produção em tempo real
kubectl logs -f deployment/api-server -n production

# Rollback para versão anterior
kubectl rollout undo deployment/api-server -n production

# Verificar status dos pods
kubectl get pods -n production
\`\`\``,
  },
  {
    id: "sub-9",
    sectionId: "4",
    title: "Status Page — Uptime Robot",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 2,
    status: "active",
    url: "https://uptimerobot.com",
  },
  {
    id: "sub-ops-3",
    sectionId: "4",
    title: "Grafana — Dashboards de Monitoramento",
    type: "external_link",
    group: "Links Úteis",
    displayOrder: 3,
    status: "active",
    url: "https://grafana.com",
  },
];

export const getSubItemsBySectionId = cache(
  async (sectionId: string): Promise<SubItem[]> => {
    if (!API_BASE) {
      return MOCK_SUB_ITEMS.filter(
        (item) => item.sectionId === sectionId && item.status === "active",
      ).sort((a, b) => a.displayOrder - b.displayOrder);
    }

    try {
      const res = await fetch(`${API_BASE}/sections/${sectionId}/sub-items`, {
        next: { revalidate: 60 },
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }

      return res.json() as Promise<SubItem[]>;
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[data] API unavailable, using mock data:", err);
        return MOCK_SUB_ITEMS.filter(
          (item) => item.sectionId === sectionId && item.status === "active",
        ).sort((a, b) => a.displayOrder - b.displayOrder);
      }
      throw new Error("Falha ao carregar os sub-itens");
    }
  },
);

// ─── Search ─────────────────────────────────────────────────────────────────

function extractSnippet(text: string, query: string, maxLen = 200): string {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const idx = lowerText.indexOf(lowerQuery);
  if (idx === -1) return text.slice(0, maxLen).trim();
  const start = Math.max(0, idx - 80);
  const end = Math.min(text.length, idx + query.length + 120);
  let snippet = text.slice(start, end).trim();
  if (start > 0) snippet = "…" + snippet;
  if (end < text.length) snippet = snippet + "…";
  return snippet;
}

// Strip markdown syntax for cleaner snippets
function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]+`/g, (m) => m.slice(1, -1))
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[|>\-_~]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function mockSearch(query: string): SearchResult[] {
  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  for (const section of MOCK_SECTIONS) {
    if (section.status !== "active") continue;
    if (
      section.name.toLowerCase().includes(q) ||
      section.description.toLowerCase().includes(q)
    ) {
      results.push({
        _id: section.id,
        type: "section",
        title: section.name,
        snippet: extractSnippet(section.description, query),
        sectionId: section.id,
        sectionName: section.name,
        sectionSlug: section.slug,
        sectionColor: section.color,
        subItemType: null,
        score: section.name.toLowerCase().includes(q) ? 2 : 1,
      });
    }
  }

  for (const subItem of MOCK_SUB_ITEMS) {
    if (subItem.status !== "active") continue;
    const section = MOCK_SECTIONS.find((s) => s.id === subItem.sectionId);
    if (!section) continue;

    const plainContent = subItem.content ? stripMarkdown(subItem.content) : "";
    const searchText = [subItem.title, plainContent, subItem.url ?? ""].join(
      " ",
    );

    if (searchText.toLowerCase().includes(q)) {
      const snippetSource = plainContent || subItem.url || "";
      results.push({
        _id: subItem.id,
        type: "sub_item",
        title: subItem.title,
        snippet: snippetSource ? extractSnippet(snippetSource, query) : null,
        sectionId: subItem.sectionId,
        sectionName: section.name,
        sectionSlug: section.slug,
        sectionColor: section.color,
        subItemType: subItem.type,
        score: subItem.title.toLowerCase().includes(q) ? 2 : 1,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export async function searchContent(query: string): Promise<SearchResult[]> {
  if (!API_BASE) {
    return mockSearch(query);
  }

  try {
    const res = await fetch(
      `${API_BASE}/search?q=${encodeURIComponent(query)}`,
    );
    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }
    return res.json() as Promise<SearchResult[]>;
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[data] API unavailable, using mock search:", err);
      return mockSearch(query);
    }
    throw new Error("Falha ao buscar conteúdo");
  }
}
