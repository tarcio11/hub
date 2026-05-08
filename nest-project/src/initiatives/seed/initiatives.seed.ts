import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import { ProjectEntity } from '../../projects/entities/project.entity';
import { ProjectIntegrationSource } from '../../projects/entities/project.enums';
import { slugifyProjectValue } from '../../projects/projects-slug';
import { InitiativeContributorEntity } from '../entities/initiative-contributor.entity';
import { InitiativeDocumentationReferenceEntity } from '../entities/initiative-documentation-reference.entity';
import { InitiativeEntity } from '../entities/initiative.entity';
import {
  InitiativeHealthStatus,
  InitiativeTaskStatus,
} from '../entities/initiative.enums';
import { InitiativeTaskContributorEntity } from '../entities/initiative-task-contributor.entity';
import { InitiativeTaskEntity } from '../entities/initiative-task.entity';

type SeedPerson = {
  name: string;
  initials: string;
  email: string;
};

type SeedInitiativeInput = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  health: InitiativeHealthStatus;
  targetDate: string;
  blockers: number;
  ownerProfile: SeedPerson;
  contributors: SeedPerson[];
  tasks: Array<{
    id: string;
    title: string;
    summary: string;
    status: InitiativeTaskStatus;
    assignee: SeedPerson;
    contributors: SeedPerson[];
    dueDate: string | null;
    blockers: string[];
  }>;
  documentation: {
    markdownContent: string | null;
    references: Array<{
      id: string;
      title: string;
      source: ProjectIntegrationSource;
      updatedAt: string;
      author?: string;
    }>;
  };
  projectSlug: string;
};

type SeedPayload = {
  initiatives: InitiativeEntity[];
  contributors: InitiativeContributorEntity[];
  tasks: InitiativeTaskEntity[];
  taskContributors: InitiativeTaskContributorEntity[];
  documentationReferences: InitiativeDocumentationReferenceEntity[];
};

const INITIATIVES_SEED: SeedInitiativeInput[] = [
  {
    slug: 'q4-platform-readiness',
    name: 'Prontidao de Plataforma Q4',
    summary: 'Estabilizar servicos principais antes do lancamento do Q1.',
    description:
      'Programa transversal para reduzir risco operacional antes da janela comercial do Q1, alinhando plataforma, observabilidade, billing e readiness de incidentes.',
    health: InitiativeHealthStatus.OnTrack,
    targetDate: '31/12',
    blockers: 2,
    ownerProfile: {
      name: 'Tarcio Almeida',
      initials: 'TA',
      email: 'tarcio_x@hotmail.com',
    },
    contributors: [
      { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
      { name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' },
      { name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' },
    ],
    tasks: [
      {
        id: 'q4-1',
        title: 'Fechar backlog de alertas P1',
        summary: 'Eliminar alertas sem owner e definir escalonamento.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        contributors: [
          {
            name: 'Tarcio Almeida',
            initials: 'TA',
            email: 'tarcio_x@hotmail.com',
          },
        ],
        dueDate: '20/12',
        blockers: [],
      },
      {
        id: 'q4-2',
        title: 'Congelar mudancas de schema critico',
        summary: 'Evitar alteracoes de alto risco durante o hardening final.',
        status: InitiativeTaskStatus.Completed,
        assignee: {
          name: 'Tarcio Almeida',
          initials: 'TA',
          email: 'tarcio_x@hotmail.com',
        },
        contributors: [{ name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' }],
        dueDate: '18/12',
        blockers: [],
      },
      {
        id: 'q4-3',
        title: 'Executar dry-run de incidentes',
        summary: 'Simular degradacao multi-servico com on-call e plataforma.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' },
        contributors: [
          { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        ],
        dueDate: '22/12',
        blockers: [],
      },
      {
        id: 'q4-4',
        title: 'Validar dashboards executivos',
        summary: 'Garantir visibilidade de SLA e rollout para lideranca.',
        status: InitiativeTaskStatus.Completed,
        assignee: {
          name: 'Tarcio Almeida',
          initials: 'TA',
          email: 'tarcio_x@hotmail.com',
        },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '23/12',
        blockers: [],
      },
      {
        id: 'q4-5',
        title: 'Assinar runbook de rollback',
        summary: 'Consolidar contingencia para auth, billing e dados.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' },
        contributors: [
          {
            name: 'Tarcio Almeida',
            initials: 'TA',
            email: 'tarcio_x@hotmail.com',
          },
        ],
        dueDate: '24/12',
        blockers: [],
      },
      {
        id: 'q4-6',
        title: 'Revisar limites de capacidade',
        summary: 'Atualizar forecast de consumo e stress tests finais.',
        status: InitiativeTaskStatus.InProgress,
        assignee: { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        contributors: [{ name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' }],
        dueDate: '26/12',
        blockers: ['Aguardando janela de carga em staging.'],
      },
      {
        id: 'q4-7',
        title: 'Concluir checklist de readiness comercial',
        summary: 'Dependencias com financeiro e suporte ainda abertas.',
        status: InitiativeTaskStatus.Blocked,
        assignee: {
          name: 'Tarcio Almeida',
          initials: 'TA',
          email: 'tarcio_x@hotmail.com',
        },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '29/12',
        blockers: [
          'Checklist de suporte ainda sem aprovacao final.',
          'Financeiro ainda nao confirmou a janela de faturamento.',
        ],
      },
    ],
    documentation: {
      markdownContent: `## Objetivo

Garantir que os servicos centrais entrem no trimestre seguinte com operacao previsivel, rollback claro e visibilidade executiva.

## Escopo atual

- Hardening de observabilidade e alertas
- Dry-run de incidentes entre auth, billing e dados
- Congelamento de mudancas de alto risco

## Saida esperada

Readiness comercial assinada, capacidade revisada e runbooks alinhados com suporte.`,
      references: [
        {
          id: 'q4-doc-1',
          title: 'Readiness review board',
          source: ProjectIntegrationSource.GoogleDrive,
          updatedAt: '2 days ago',
          author: 'Tarcio',
        },
        {
          id: 'q4-doc-2',
          title: 'Incident rehearsal notes',
          source: ProjectIntegrationSource.Local,
          updatedAt: 'Yesterday',
          author: 'Renata',
        },
      ],
    },
    projectSlug: 'infra-platform',
  },
  {
    slug: 'billing-overhaul',
    name: 'Modernizacao do Faturamento',
    summary: 'Substituir o faturamento legado pela nova API de Faturamento.',
    description:
      'Iniciativa para migrar medicao, cobranca e conciliacao para a nova stack de billing, reduzindo manutencao no legado e aproximando produto de financeiro.',
    health: InitiativeHealthStatus.AtRisk,
    targetDate: '31/01',
    blockers: 5,
    ownerProfile: {
      name: 'Maria Silva',
      initials: 'MS',
      email: 'maria@acme.dev',
    },
    contributors: [
      { name: 'Tarcio Almeida', initials: 'TA', email: 'tarcio_x@hotmail.com' },
      { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
      { name: 'Joao Pereira', initials: 'JP', email: 'joao@acme.dev' },
    ],
    tasks: [
      {
        id: 'billing-1',
        title: 'Publicar contrato v3 de invoice',
        summary: 'Fechar campos finais com produto e financeiro.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' },
        contributors: [
          {
            name: 'Tarcio Almeida',
            initials: 'TA',
            email: 'tarcio_x@hotmail.com',
          },
        ],
        dueDate: '10/01',
        blockers: [],
      },
      {
        id: 'billing-2',
        title: 'Sincronizar webhooks Stripe',
        summary: 'Adicionar camada de idempotencia e reprocessamento.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '14/01',
        blockers: [],
      },
      {
        id: 'billing-3',
        title: 'Migrar reconciliacao diaria',
        summary: 'Replicar rotina legada com checkpoints auditaveis.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Joao Pereira', initials: 'JP', email: 'joao@acme.dev' },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '18/01',
        blockers: [],
      },
      {
        id: 'billing-4',
        title: 'Fechar trilha fiscal',
        summary: 'Mapear eventos faltantes para fechamento contabil.',
        status: InitiativeTaskStatus.InProgress,
        assignee: { name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' },
        contributors: [{ name: 'Joao Pereira', initials: 'JP', email: 'joao@acme.dev' }],
        dueDate: '22/01',
        blockers: ['Validacao de financeiro ainda pendente.'],
      },
      {
        id: 'billing-5',
        title: 'Concluir import historico',
        summary: 'Carga retroativa do legado para comparacao de faturas.',
        status: InitiativeTaskStatus.Planned,
        assignee: { name: 'Joao Pereira', initials: 'JP', email: 'joao@acme.dev' },
        contributors: [{ name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' }],
        dueDate: '25/01',
        blockers: ['Infra de warehouse ainda com throughput baixo.'],
      },
      {
        id: 'billing-6',
        title: 'Liberar dashboard de disputas',
        summary: 'Expor indicadores para suporte e financeiro.',
        status: InitiativeTaskStatus.Planned,
        assignee: { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '27/01',
        blockers: ['Dependencia do novo endpoint de chargebacks.'],
      },
      {
        id: 'billing-7',
        title: 'Ensaiar cutover',
        summary: 'Executar janela simulada com rollback documentado.',
        status: InitiativeTaskStatus.Blocked,
        assignee: { name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' },
        contributors: [
          {
            name: 'Tarcio Almeida',
            initials: 'TA',
            email: 'tarcio_x@hotmail.com',
          },
        ],
        dueDate: '29/01',
        blockers: ['Reconciliacao diaria ainda sem paridade.'],
      },
      {
        id: 'billing-8',
        title: 'Congelar write-path legado',
        summary: 'Trocar origem de gravacao sem afetar exportacoes.',
        status: InitiativeTaskStatus.Blocked,
        assignee: { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
        contributors: [{ name: 'Maria Silva', initials: 'MS', email: 'maria@acme.dev' }],
        dueDate: '31/01',
        blockers: ['Dependencia do cutover aprovado.'],
      },
    ],
    documentation: {
      markdownContent: null,
      references: [
        {
          id: 'billing-doc-1',
          title: 'Billing migration RFC',
          source: ProjectIntegrationSource.GoogleDrive,
          updatedAt: '3 days ago',
          author: 'Maria',
        },
        {
          id: 'billing-doc-2',
          title: 'billing-api README',
          source: ProjectIntegrationSource.GitHub,
          updatedAt: 'Yesterday',
          author: 'platform-bot',
        },
        {
          id: 'billing-doc-3',
          title: 'Legacy chargeback checklist',
          source: ProjectIntegrationSource.Local,
          updatedAt: '1 week ago',
          author: 'Lucas',
        },
      ],
    },
    projectSlug: 'billing-api',
  },
  {
    slug: 'developer-experience',
    name: 'Experiencia do Desenvolvedor',
    summary: 'Reduzir o tempo de configuracao local para menos de 5 minutos.',
    description:
      'Iniciativa focada em onboarding tecnico, padronizacao de ambientes e feedback loops mais curtos para engenheiros de produto e plataforma.',
    health: InitiativeHealthStatus.OnTrack,
    targetDate: '15/02',
    blockers: 1,
    ownerProfile: {
      name: 'Renata Dias',
      initials: 'RD',
      email: 'renata@acme.dev',
    },
    contributors: [
      { name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' },
      { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
    ],
    tasks: [
      {
        id: 'dx-1',
        title: 'Padronizar bootstrap local',
        summary: 'Consolidar dependencias e bootstrap em um unico script.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        contributors: [{ name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' }],
        dueDate: '22/01',
        blockers: [],
      },
      {
        id: 'dx-2',
        title: 'Medir tempo de setup por stack',
        summary: 'Coletar baseline em web, backend e dados.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' },
        contributors: [{ name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' }],
        dueDate: '25/01',
        blockers: [],
      },
      {
        id: 'dx-3',
        title: 'Publicar trilha guiada no docs hub',
        summary: 'Fluxo com checkpoints por perfil de engenharia.',
        status: InitiativeTaskStatus.Completed,
        assignee: { name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' },
        contributors: [{ name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' }],
        dueDate: '29/01',
        blockers: [],
      },
      {
        id: 'dx-4',
        title: 'Adicionar verificacao de pre-requisitos',
        summary: 'Detectar Node, pnpm, Docker e credenciais locais.',
        status: InitiativeTaskStatus.InProgress,
        assignee: { name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' },
        contributors: [{ name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' }],
        dueDate: '03/02',
        blockers: [],
      },
      {
        id: 'dx-5',
        title: 'Unificar dados de telemetria de onboarding',
        summary: 'Levar metricas para o painel do time de plataforma.',
        status: InitiativeTaskStatus.Planned,
        assignee: { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        contributors: [{ name: 'Ana Costa', initials: 'AC', email: 'ana@acme.dev' }],
        dueDate: '10/02',
        blockers: ['Telemetry SDK ainda sem evento padrao.'],
      },
      {
        id: 'dx-6',
        title: 'Rodar piloto com novos engenheiros',
        summary: 'Validar se o setup fica abaixo de 5 minutos.',
        status: InitiativeTaskStatus.Planned,
        assignee: { name: 'Renata Dias', initials: 'RD', email: 'renata@acme.dev' },
        contributors: [{ name: 'Lucas Reis', initials: 'LR', email: 'lucas@acme.dev' }],
        dueDate: '15/02',
        blockers: [],
      },
    ],
    documentation: {
      markdownContent: null,
      references: [],
    },
    projectSlug: 'infra-platform',
  },
];

export function buildInitiativesSeedPayload(
  projectsBySlug: Map<string, ProjectEntity>,
): SeedPayload {
  const payload: SeedPayload = {
    initiatives: [],
    contributors: [],
    tasks: [],
    taskContributors: [],
    documentationReferences: [],
  };

  for (const initiative of INITIATIVES_SEED) {
    const project = projectsBySlug.get(initiative.projectSlug);

    if (!project) {
      throw new Error(
        `Missing project seed for initiative "${initiative.slug}" and project "${initiative.projectSlug}".`,
      );
    }

    const initiativeId = stableUuid(`initiative:${initiative.slug}`);

    payload.initiatives.push({
      id: initiativeId,
      projectId: project.id,
      slug: initiative.slug,
      name: initiative.name,
      summary: initiative.summary,
      description: initiative.description,
      health: initiative.health,
      ownerName: initiative.ownerProfile.name,
      ownerInitials: initiative.ownerProfile.initials,
      ownerEmail: initiative.ownerProfile.email,
      targetDate: initiative.targetDate,
      blockers: initiative.blockers,
      markdownContent: initiative.documentation.markdownContent,
    } as InitiativeEntity);

    initiative.contributors.forEach((contributor, position) => {
      payload.contributors.push({
        id: stableUuid(`initiative:${initiative.slug}:contributor:${contributor.email}`),
        initiativeId,
        name: contributor.name,
        initials: contributor.initials,
        email: contributor.email,
        position,
      } as InitiativeContributorEntity);
    });

    initiative.tasks.forEach((task, position) => {
      const taskId = stableUuid(`initiative:${initiative.slug}:task:${task.id}`);

      payload.tasks.push({
        id: taskId,
        initiativeId,
        title: task.title,
        summary: task.summary,
        status: task.status,
        assigneeName: task.assignee.name,
        assigneeInitials: task.assignee.initials,
        assigneeEmail: task.assignee.email,
        dueDate: task.dueDate,
        blockers: task.blockers,
        position,
      } as InitiativeTaskEntity);

      task.contributors.forEach((contributor, contributorPosition) => {
        payload.taskContributors.push({
          id: stableUuid(
            `initiative:${initiative.slug}:task:${task.id}:contributor:${contributor.email}`,
          ),
          taskId,
          name: contributor.name,
          initials: contributor.initials,
          email: contributor.email,
          position: contributorPosition,
        } as InitiativeTaskContributorEntity);
      });
    });

    initiative.documentation.references.forEach((reference, position) => {
      payload.documentationReferences.push({
        id: stableUuid(`initiative:${initiative.slug}:reference:${reference.id}`),
        initiativeId,
        title: reference.title,
        source: reference.source,
        url: buildDocumentationUrl(initiative.slug, reference.source, reference.title),
        updatedAtLabel: reference.updatedAt,
        author: reference.author ?? null,
        position,
      } as InitiativeDocumentationReferenceEntity);
    });
  }

  return payload;
}

export async function seedInitiativesData(dataSource: DataSource): Promise<void> {
  const projects = await dataSource.getRepository(ProjectEntity).findBy([
    { slug: 'infra-platform' },
    { slug: 'billing-api' },
  ]);
  const payload = buildInitiativesSeedPayload(
    new Map(projects.map((project) => [project.slug, project])),
  );

  await dataSource.transaction(async (manager) => {
    await manager.insert(InitiativeEntity, payload.initiatives);
    await manager.insert(InitiativeContributorEntity, payload.contributors);
    await manager.insert(InitiativeTaskEntity, payload.tasks);
    await manager.insert(
      InitiativeTaskContributorEntity,
      payload.taskContributors,
    );
    await manager.insert(
      InitiativeDocumentationReferenceEntity,
      payload.documentationReferences,
    );
  });
}

function stableUuid(key: string): string {
  const hash = createHash('md5').update(key).digest('hex');

  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(
    12,
    16,
  )}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
}

function buildDocumentationUrl(
  initiativeSlug: string,
  source: ProjectIntegrationSource,
  title: string,
): string {
  const path = slugifyProjectValue(title);

  if (source === ProjectIntegrationSource.GitHub) {
    return `https://github.com/acme/${initiativeSlug}/blob/main/${path}`;
  }

  if (source === ProjectIntegrationSource.GoogleDrive) {
    return `https://drive.google.com/file/d/${initiativeSlug}-${path}`;
  }

  if (source === ProjectIntegrationSource.Kanbanize) {
    return `https://kanbanize.perssua.internal/initiatives/${initiativeSlug}/${path}`;
  }

  return `https://docs.perssua.internal/initiatives/${initiativeSlug}/${path}`;
}
