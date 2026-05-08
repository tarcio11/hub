import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ProjectEntity } from '../projects/entities/project.entity';
import { InitiativeContributorEntity } from './entities/initiative-contributor.entity';
import { InitiativeDocumentationReferenceEntity } from './entities/initiative-documentation-reference.entity';
import { InitiativeEntity } from './entities/initiative.entity';
import {
  InitiativeHealthStatus,
  InitiativeTaskStatus,
} from './entities/initiative.enums';
import { InitiativeTaskContributorEntity } from './entities/initiative-task-contributor.entity';
import { InitiativeTaskEntity } from './entities/initiative-task.entity';
import {
  InitiativeConflictError,
  InitiativeLinkedProjectNotFoundError,
} from './initiatives.errors';
import { InitiativesRepository } from './repositories/initiatives.repository';
import { InitiativesService } from './initiatives.service';

describe('InitiativesService', () => {
  let service: InitiativesService;
  let initiativesRepository: {
    findSummaries: jest.Mock;
    findDetailBySlug: jest.Mock;
    existsBySlug: jest.Mock;
    findProjectBySlug: jest.Mock;
  };
  let dataSource: { transaction: jest.Mock };

  beforeEach(async () => {
    initiativesRepository = {
      findSummaries: jest.fn(),
      findDetailBySlug: jest.fn(),
      existsBySlug: jest.fn(),
      findProjectBySlug: jest.fn(),
    };

    dataSource = {
      transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InitiativesService,
        { provide: DataSource, useValue: dataSource },
        { provide: InitiativesRepository, useValue: initiativesRepository },
      ],
    }).compile();

    service = module.get(InitiativesService);
  });

  it('maps summaries with task-derived progress', async () => {
    initiativesRepository.findSummaries.mockResolvedValue([
      createInitiativeEntity({
        tasks: [
          createTaskEntity({ status: InitiativeTaskStatus.Completed }),
          createTaskEntity({ id: 'task-2', status: InitiativeTaskStatus.Blocked }),
          createTaskEntity({
            id: 'task-3',
            status: InitiativeTaskStatus.InProgress,
          }),
        ],
      }),
    ]);

    const summaries = await service.findAll();

    expect(summaries).toEqual([
      expect.objectContaining({
        slug: 'q4-platform-readiness',
        progress: 33,
        contributorsCount: 2,
        relatedProject: expect.objectContaining({
          slug: 'infra-platform',
        }),
      }),
    ]);
  });

  it('returns detail payload with sorted tasks and references', async () => {
    initiativesRepository.findDetailBySlug.mockResolvedValue(
      createInitiativeEntity({
        documentationReferences: [
          createDocumentationReferenceEntity({
            id: 'ref-2',
            position: 1,
            updatedAtLabel: 'Yesterday',
          }),
          createDocumentationReferenceEntity({
            id: 'ref-1',
            position: 0,
            title: 'Readiness review board',
          }),
        ],
        tasks: [
          createTaskEntity({
            id: 'task-2',
            position: 1,
            status: InitiativeTaskStatus.Completed,
          }),
          createTaskEntity({
            id: 'task-1',
            position: 0,
            contributors: [
              createTaskContributorEntity({
                email: 'ana@acme.dev',
                position: 1,
              }),
              createTaskContributorEntity({
                email: 'renata@acme.dev',
                position: 0,
              }),
            ],
          }),
        ],
      }),
    );

    const detail = await service.findBySlug('q4-platform-readiness');

    expect(detail).toEqual(
      expect.objectContaining({
        slug: 'q4-platform-readiness',
        progress: 50,
        tasks: [
          expect.objectContaining({ id: 'task-1' }),
          expect.objectContaining({ id: 'task-2' }),
        ],
        documentation: expect.objectContaining({
          references: [
            expect.objectContaining({ id: 'ref-1' }),
            expect.objectContaining({ id: 'ref-2' }),
          ],
        }),
      }),
    );
    expect(detail?.tasks[0].contributors[0].email).toBe('renata@acme.dev');
  });

  it('returns null when the initiative does not exist', async () => {
    initiativesRepository.findDetailBySlug.mockResolvedValue(null);

    await expect(service.findBySlug('missing-initiative')).resolves.toBeNull();
  });

  describe('createInitiative', () => {
    const validDto = {
      name: 'Nova Iniciativa',
      summary: 'Resumo da iniciativa.',
      description: 'Descricao detalhada.',
      owner: {
        name: 'Tarcio Almeida',
        initials: 'TA',
        email: 'tarcio@example.com',
      },
      projectSlug: 'infra-platform',
    };

    const actor = { name: 'Tarcio Almeida', email: 'tarcio@example.com' };

    it('creates initiative and returns detail DTO', async () => {
      initiativesRepository.existsBySlug.mockResolvedValue(false);
      initiativesRepository.findProjectBySlug.mockResolvedValue(
        createProjectEntity(),
      );
      dataSource.transaction.mockImplementation((cb: (manager: any) => Promise<void>) =>
        cb({ create: jest.fn().mockReturnValue({}), save: jest.fn() }),
      );
      initiativesRepository.findDetailBySlug.mockResolvedValue(
        createInitiativeEntity({
          slug: 'nova-iniciativa',
          name: 'Nova Iniciativa',
          tasks: [],
          contributors: [],
          documentationReferences: [],
        }),
      );

      const result = await service.createInitiative(validDto, actor);

      expect(result).toEqual(
        expect.objectContaining({
          slug: 'nova-iniciativa',
          name: 'Nova Iniciativa',
          progress: 0,
          relatedProject: expect.objectContaining({ slug: 'infra-platform' }),
        }),
      );
    });

    it('derives slug from name when slug is omitted', async () => {
      initiativesRepository.existsBySlug.mockResolvedValue(false);
      initiativesRepository.findProjectBySlug.mockResolvedValue(
        createProjectEntity(),
      );
      dataSource.transaction.mockImplementation((cb: (manager: any) => Promise<void>) =>
        cb({ create: jest.fn().mockReturnValue({}), save: jest.fn() }),
      );
      initiativesRepository.findDetailBySlug.mockResolvedValue(
        createInitiativeEntity({ slug: 'nova-iniciativa', tasks: [], contributors: [], documentationReferences: [] }),
      );

      await service.createInitiative(validDto, actor);

      expect(initiativesRepository.existsBySlug).toHaveBeenCalledWith('nova-iniciativa');
    });

    it('uses provided slug over derived name slug', async () => {
      initiativesRepository.existsBySlug.mockResolvedValue(false);
      initiativesRepository.findProjectBySlug.mockResolvedValue(
        createProjectEntity(),
      );
      dataSource.transaction.mockImplementation((cb: (manager: any) => Promise<void>) =>
        cb({ create: jest.fn().mockReturnValue({}), save: jest.fn() }),
      );
      initiativesRepository.findDetailBySlug.mockResolvedValue(
        createInitiativeEntity({ slug: 'custom-slug', tasks: [], contributors: [], documentationReferences: [] }),
      );

      await service.createInitiative({ ...validDto, slug: 'Custom Slug!' }, actor);

      expect(initiativesRepository.existsBySlug).toHaveBeenCalledWith('custom-slug');
    });

    it('throws InitiativeConflictError when slug is already taken', async () => {
      initiativesRepository.existsBySlug.mockResolvedValue(true);

      await expect(service.createInitiative(validDto, actor)).rejects.toThrow(
        InitiativeConflictError,
      );
      expect(dataSource.transaction).not.toHaveBeenCalled();
    });

    it('throws InitiativeLinkedProjectNotFoundError when project slug does not exist', async () => {
      initiativesRepository.existsBySlug.mockResolvedValue(false);
      initiativesRepository.findProjectBySlug.mockResolvedValue(null);

      await expect(service.createInitiative(validDto, actor)).rejects.toThrow(
        InitiativeLinkedProjectNotFoundError,
      );
      expect(dataSource.transaction).not.toHaveBeenCalled();
    });
  });
});

function createInitiativeEntity(
  overrides: Partial<InitiativeEntity> = {},
): InitiativeEntity {
  return {
    id: 'initiative-id',
    projectId: 'project-id',
    slug: 'q4-platform-readiness',
    name: 'Prontidao de Plataforma Q4',
    summary: 'Resumo',
    description: 'Descricao',
    health: InitiativeHealthStatus.OnTrack,
    ownerName: 'Tarcio Almeida',
    ownerInitials: 'TA',
    ownerEmail: 'tarcio_x@hotmail.com',
    targetDate: '31/12',
    blockers: 2,
    markdownContent: '## Objetivo',
    project: createProjectEntity(),
    contributors: [
      createContributorEntity({
        name: 'Renata Dias',
        initials: 'RD',
        email: 'renata@acme.dev',
        position: 0,
      }),
      createContributorEntity({
        name: 'Maria Silva',
        initials: 'MS',
        email: 'maria@acme.dev',
        position: 1,
      }),
    ],
    tasks: [createTaskEntity()],
    documentationReferences: [createDocumentationReferenceEntity()],
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  };
}

function createProjectEntity(
  overrides: Partial<ProjectEntity> = {},
): ProjectEntity {
  return {
    id: 'project-id',
    slug: 'infra-platform',
    name: 'Plataforma de Infraestrutura',
    summary: 'Kubernetes, observabilidade e experiencia do desenvolvedor.',
    description: 'Descricao',
    health: 'on-track',
    priority: 'medium',
    status: 'in-progress',
    progress: 88,
    leadName: 'Renata Dias',
    leadInitials: 'RD',
    leadEmail: 'renata@acme.dev',
    targetDate: '2026-12-05',
    issuesCount: 0,
    integrations: [],
    activityEntries: [],
    activityComments: [],
    documents: [],
    repositories: [],
    architectureNotes: [],
    milestones: [],
    initiatives: [],
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  } as ProjectEntity;
}

function createContributorEntity(
  overrides: Partial<InitiativeContributorEntity> = {},
): InitiativeContributorEntity {
  return {
    id: 'contributor-id',
    initiativeId: 'initiative-id',
    name: 'Renata Dias',
    initials: 'RD',
    email: 'renata@acme.dev',
    position: 0,
    initiative: undefined as never,
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  };
}

function createTaskEntity(
  overrides: Partial<InitiativeTaskEntity> = {},
): InitiativeTaskEntity {
  return {
    id: 'task-1',
    initiativeId: 'initiative-id',
    title: 'Executar dry-run de incidentes',
    summary: 'Resumo da tarefa',
    status: InitiativeTaskStatus.InProgress,
    assigneeName: 'Ana Costa',
    assigneeInitials: 'AC',
    assigneeEmail: 'ana@acme.dev',
    dueDate: '22/12',
    blockers: [],
    position: 0,
    initiative: undefined as never,
    contributors: [createTaskContributorEntity()],
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  };
}

function createTaskContributorEntity(
  overrides: Partial<InitiativeTaskContributorEntity> = {},
): InitiativeTaskContributorEntity {
  return {
    id: 'task-contributor-id',
    taskId: 'task-1',
    name: 'Tarcio Almeida',
    initials: 'TA',
    email: 'tarcio_x@hotmail.com',
    position: 0,
    task: undefined as never,
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  };
}

function createDocumentationReferenceEntity(
  overrides: Partial<InitiativeDocumentationReferenceEntity> = {},
): InitiativeDocumentationReferenceEntity {
  return {
    id: 'ref-1',
    initiativeId: 'initiative-id',
    title: 'Readiness review board',
    source: 'google-drive',
    url: 'https://drive.google.com/file/d/readiness',
    updatedAtLabel: '2 days ago',
    author: 'Tarcio',
    position: 0,
    initiative: undefined as never,
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    ...overrides,
  };
}
