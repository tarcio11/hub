import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectHealthStatus, ProjectPriority, ProjectStatus } from './entities/project.enums';
import { ProjectActivityEntryNotFoundError, ProjectConflictError } from './projects.errors';
import { ProjectsRepository } from './repositories/projects.repository';
import { ProjectActivityRepository } from './repositories/project-activity.repository';
import { ProjectRepositoriesRepository } from './repositories/project-repositories.repository';
import { ProjectMilestonesRepository } from './repositories/project-milestones.repository';
import { PROJECTS_DOCUMENT_STORAGE } from './storage/projects-document-storage';
import { ProjectsService } from './projects.service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let projectsRepository: {
    existsBySlug: jest.Mock;
    findDetailBySlug: jest.Mock;
    findBySlug: jest.Mock;
  };
  let projectActivityRepository: {
    findEntryById: jest.Mock;
    existsReactionByActivityEntryIdAndEmoji: jest.Mock;
    createReaction: jest.Mock;
    saveReaction: jest.Mock;
    createComment: jest.Mock;
    saveComment: jest.Mock;
  };
  let dataSource: {
    transaction: jest.Mock;
  };

  beforeEach(async () => {
    projectsRepository = {
      existsBySlug: jest.fn(),
      findDetailBySlug: jest.fn(),
      findBySlug: jest.fn(),
    };
    projectActivityRepository = {
      findEntryById: jest.fn(),
      existsReactionByActivityEntryIdAndEmoji: jest.fn(),
      createReaction: jest.fn(),
      saveReaction: jest.fn(),
      createComment: jest.fn(),
      saveComment: jest.fn(),
    };
    dataSource = {
      transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: DataSource, useValue: dataSource },
        { provide: ProjectsRepository, useValue: projectsRepository },
        { provide: ProjectActivityRepository, useValue: projectActivityRepository },
        {
          provide: ProjectRepositoriesRepository,
          useValue: { existsByProjectIdAndName: jest.fn() },
        },
        {
          provide: ProjectMilestonesRepository,
          useValue: { findByProjectId: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: PROJECTS_DOCUMENT_STORAGE,
          useValue: { store: jest.fn(), read: jest.fn(), delete: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(ProjectsService);
  });

  it('throws a conflict when creating a project with an existing slug', async () => {
    projectsRepository.existsBySlug.mockResolvedValue(true);

    const payload: CreateProjectDto = {
      name: 'Servico de Auth',
      summary: 'Resumo do projeto',
      description: 'Descricao do projeto',
      lead: {
        name: 'Tarcio Almeida',
        initials: 'TA',
        email: 'tarcio@example.com',
      },
    };

    await expect(
      service.createProject(payload, {
        name: 'Tarcio Almeida',
        email: 'tarcio@example.com',
      }),
    ).rejects.toBeInstanceOf(ProjectConflictError);

    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('creates a project with a normalized slug and returns the detail payload', async () => {
    projectsRepository.existsBySlug.mockResolvedValue(false);
    dataSource.transaction.mockImplementation(async (callback) =>
      callback({
        create: (_entity: unknown, payload: Record<string, unknown>) => ({ ...payload }),
        save: async (entity: Record<string, unknown>) => ({
          id: entity.id ?? 'project-id',
          createdAt: entity.createdAt ?? new Date('2026-05-04T00:00:00.000Z'),
          updatedAt: new Date('2026-05-04T00:00:00.000Z'),
          ...entity,
        }),
      }),
    );
    projectsRepository.findDetailBySlug.mockResolvedValue(
      createProjectDetailEntity({
        slug: 'novo-projeto',
        name: 'Novo Projeto',
      }),
    );

    const project = await service.createProject(
      {
        name: 'Novo Projeto',
        summary: 'Resumo do novo projeto',
        description: 'Descricao longa do novo projeto',
        health: ProjectHealthStatus.OnTrack,
        priority: ProjectPriority.High,
        status: ProjectStatus.Planned,
        lead: {
          name: 'Renata Dias',
          initials: 'RD',
          email: 'renata@example.com',
        },
      },
      {
        name: 'Renata Dias',
        email: 'renata@example.com',
      },
    );

    expect(project.slug).toBe('novo-projeto');
    expect(project.name).toBe('Novo Projeto');
    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
  });

  it('throws when reacting to an activity entry that does not belong to the project', async () => {
    projectsRepository.findBySlug.mockResolvedValue({ id: 'project-1', slug: 'auth-service' });
    projectActivityRepository.findEntryById.mockResolvedValue({
      id: 'entry-1',
      projectId: 'project-2',
    });

    await expect(
      service.addActivityReaction(
        'auth-service',
        'entry-1',
        { emoji: ':rocket:' },
        {
          name: 'Tarcio Almeida',
          email: 'tarcio@example.com',
        },
      ),
    ).rejects.toBeInstanceOf(ProjectActivityEntryNotFoundError);
  });

  it('throws a conflict when the same emoji is added twice to the same activity entry', async () => {
    projectsRepository.findBySlug.mockResolvedValue({ id: 'project-1', slug: 'auth-service' });
    projectActivityRepository.findEntryById.mockResolvedValue({
      id: 'entry-1',
      projectId: 'project-1',
    });
    projectActivityRepository.existsReactionByActivityEntryIdAndEmoji.mockResolvedValue(
      true,
    );

    await expect(
      service.addActivityReaction(
        'auth-service',
        'entry-1',
        { emoji: ':rocket:' },
        {
          name: 'Tarcio Almeida',
          email: 'tarcio@example.com',
        },
      ),
    ).rejects.toBeInstanceOf(ProjectConflictError);
  });
});

function createProjectDetailEntity(
  overrides: Partial<Record<string, unknown>> = {},
): Record<string, unknown> {
  return {
    id: 'project-id',
    createdAt: new Date('2026-05-04T00:00:00.000Z'),
    updatedAt: new Date('2026-05-04T00:00:00.000Z'),
    slug: 'auth-service',
    name: 'Servico de Auth',
    summary: 'Resumo',
    description: 'Descricao',
    health: ProjectHealthStatus.OnTrack,
    priority: ProjectPriority.High,
    status: ProjectStatus.Planned,
    progress: 42,
    targetDate: null,
    issuesCount: 2,
    integrations: [],
    leadName: 'Tarcio Almeida',
    leadInitials: 'TA',
    leadEmail: 'tarcio@example.com',
    activityEntries: [],
    documents: [],
    repositories: [],
    architectureNotes: [],
    milestones: [],
    ...overrides,
  };
}
