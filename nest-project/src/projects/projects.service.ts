import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { CreateProjectArchitectureNoteDto } from './dto/create-project-architecture-note.dto';
import { CreateProjectCommentDto } from './dto/create-project-comment.dto';
import { CreateProjectDocumentLinkDto } from './dto/create-project-document-link.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { CreateProjectMilestoneDto } from './dto/create-project-milestone.dto';
import { CreateProjectReactionDto } from './dto/create-project-reaction.dto';
import { CreateProjectRepositoryDto } from './dto/create-project-repository.dto';
import { CreateProjectUpdateDto } from './dto/create-project-update.dto';
import { ProjectActivityEntryEntity } from './entities/project-activity-entry.entity';
import { ProjectActivityCommentEntity } from './entities/project-activity-comment.entity';
import { ProjectActivityReactionEntity } from './entities/project-activity-reaction.entity';
import { ProjectArchitectureNoteEntity } from './entities/project-architecture-note.entity';
import { ProjectDocumentEntity } from './entities/project-document.entity';
import { ProjectMilestoneEntity } from './entities/project-milestone.entity';
import { ProjectRepositoryEntity } from './entities/project-repository.entity';
import { ProjectEntity } from './entities/project.entity';
import {
  ProjectActivityEntryResponseDto,
  ProjectActivityReactionResponseDto,
  ProjectActivityCommentResponseDto,
  ProjectArchitectureNoteResponseDto,
  ProjectDetailResponseDto,
  ProjectDocumentResponseDto,
  ProjectMilestoneResponseDto,
  ProjectRepositoryResponseDto,
} from './dto/project-detail-response.dto';
import {
  ProjectLatestActivitySummaryResponseDto,
  ProjectLeadResponseDto,
  ProjectSummaryResponseDto,
} from './dto/project-summary-response.dto';
import { ProjectsListQueryDto } from './dto/projects-list-query.dto';
import {
  ProjectActivityKind as ProjectActivityKindEnum,
  ProjectDocumentKind as ProjectDocumentKindEnum,
  ProjectHealthStatus,
  ProjectIntegrationSource,
  ProjectMilestoneStatus,
  ProjectPriority,
  ProjectStatus,
} from './entities/project.enums';
import {
  ProjectActivityEntryNotFoundError,
  ProjectConflictError,
  ProjectNotFoundError,
} from './projects.errors';
import { slugifyProjectValue } from './projects-slug';
import type { ProjectsWriteActor } from './projects-write-actor';
import { ProjectActivityRepository } from './repositories/project-activity.repository';
import { ProjectMilestonesRepository } from './repositories/project-milestones.repository';
import { ProjectRepositoriesRepository } from './repositories/project-repositories.repository';
import { ProjectsRepository } from './repositories/projects.repository';
import {
  PROJECTS_DOCUMENT_STORAGE,
  type ProjectsDocumentStorage,
} from './storage/projects-document-storage';
import { UploadProjectDocumentDto } from './dto/upload-project-document.dto';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly projectsRepository: ProjectsRepository,
    private readonly projectActivityRepository: ProjectActivityRepository,
    private readonly projectRepositoriesRepository: ProjectRepositoriesRepository,
    private readonly projectMilestonesRepository: ProjectMilestonesRepository,
    @Inject(PROJECTS_DOCUMENT_STORAGE)
    private readonly projectsDocumentStorage: ProjectsDocumentStorage,
  ) {}

  async findAll(
    query: ProjectsListQueryDto,
  ): Promise<ProjectSummaryResponseDto[]> {
    const projects = await this.projectsRepository.findSummaries(query);

    return projects.map((project) =>
      plainToInstance(
        ProjectSummaryResponseDto,
        {
          id: project.id,
          slug: project.slug,
          name: project.name,
          summary: project.summary,
          health: project.health,
          priority: project.priority,
          progress: project.progress,
          targetDate: project.targetDate,
          documentsCount:
            project.documents?.filter((document) => document.kind !== 'markdown')
              .length ?? 0,
          lead: this.toLead(project),
          latestActivity: this.toLatestActivity(project),
        },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async findBySlug(slug: string): Promise<ProjectDetailResponseDto | null> {
    const project = await this.projectsRepository.findDetailBySlug(slug);

    if (!project) {
      return null;
    }

    const activityEntries = this.sortActivityEntries(project.activityEntries);

    return plainToInstance(
      ProjectDetailResponseDto,
      {
        id: project.id,
        createdAt: project.createdAt,
        slug: project.slug,
        name: project.name,
        summary: project.summary,
        description: project.description,
        health: project.health,
        priority: project.priority,
        status: project.status,
        progress: project.progress,
        targetDate: project.targetDate,
        issuesCount: project.issuesCount,
        integrations: project.integrations,
        lead: this.toLead(project),
        latestActivity: this.toLatestActivity(project),
        activityEntries: activityEntries.map((activityEntry) =>
          this.toActivityEntry(activityEntry),
        ),
        documents: this.sortDocuments(project.documents).map((document) =>
          this.toDocument(document),
        ),
        repositories: this.sortRepositories(project.repositories).map(
          (repository) => this.toRepository(repository),
        ),
        architectureNotes: this.sortArchitectureNotes(
          project.architectureNotes,
        ).map((architectureNote) => this.toArchitectureNote(architectureNote)),
        milestones: this.sortMilestones(project.milestones).map((milestone) =>
          this.toMilestone(milestone),
        ),
      },
      { excludeExtraneousValues: true },
    );
  }

  async createProject(
    createProjectDto: CreateProjectDto,
    actor: ProjectsWriteActor,
  ): Promise<ProjectDetailResponseDto> {
    const slug = slugifyProjectValue(
      this.normalizeText(createProjectDto.slug ?? createProjectDto.name),
    );

    if (!slug) {
      throw new ProjectConflictError('Project slug cannot be empty.');
    }

    if (await this.projectsRepository.existsBySlug(slug)) {
      throw new ProjectConflictError(
        `Project with slug "${slug}" already exists.`,
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const project = manager.create(ProjectEntity, {
        id: randomUUID(),
        slug,
        name: this.normalizeText(createProjectDto.name),
        summary: this.normalizeText(createProjectDto.summary),
        description: this.normalizeText(createProjectDto.description),
        health: createProjectDto.health ?? ProjectHealthStatus.NoUpdate,
        priority: createProjectDto.priority ?? ProjectPriority.NoPriority,
        status: createProjectDto.status ?? ProjectStatus.Backlog,
        progress: createProjectDto.progress ?? 0,
        leadName: this.normalizeText(createProjectDto.lead.name),
        leadInitials: this.normalizeText(createProjectDto.lead.initials),
        leadEmail: this.normalizeText(createProjectDto.lead.email),
        targetDate: createProjectDto.targetDate ?? null,
        issuesCount: createProjectDto.issuesCount ?? 0,
        integrations: createProjectDto.integrations ?? [],
      });

      await manager.save(project);

      const initialActivityEntry = manager.create(ProjectActivityEntryEntity, {
        id: randomUUID(),
        projectId: project.id,
        kind: ProjectActivityKindEnum.System,
        body: `${actor.name} criou o projeto ${project.name}.`,
        healthSnapshot: project.health,
        authorName: actor.name,
        authorEmail: actor.email,
      });

      await manager.save(initialActivityEntry);
    });

    return this.buildProjectDetailOrThrow(slug);
  }

  async addMilestone(
    slug: string,
    createProjectMilestoneDto: CreateProjectMilestoneDto,
    actor: ProjectsWriteActor,
  ): Promise<ProjectMilestoneResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);
    const existingMilestones = await this.projectMilestonesRepository.findByProjectId(
      project.id,
    );
    const fallbackPosition =
      existingMilestones.at(-1)?.position !== undefined
        ? existingMilestones.at(-1)!.position + 1
        : 0;
    const milestoneStatus =
      createProjectMilestoneDto.status ?? ProjectMilestoneStatus.Planned;

    return this.dataSource.transaction(async (manager) => {
      const milestone = manager.create(ProjectMilestoneEntity, {
        id: randomUUID(),
        projectId: project.id,
        title: this.normalizeText(createProjectMilestoneDto.title),
        description: this.normalizeOptionalText(
          createProjectMilestoneDto.description,
        ),
        status: milestoneStatus,
        dueDate: createProjectMilestoneDto.dueDate ?? null,
        completedAt:
          milestoneStatus === ProjectMilestoneStatus.Completed ? new Date() : null,
        position: createProjectMilestoneDto.position ?? fallbackPosition,
      });

      const savedMilestone = await manager.save(milestone);

      const milestoneEntry = manager.create(ProjectActivityEntryEntity, {
        id: randomUUID(),
        projectId: project.id,
        kind: ProjectActivityKindEnum.Milestone,
        body: `${actor.name} adicionou o marco "${savedMilestone.title}".`,
        healthSnapshot: null,
        authorName: actor.name,
        authorEmail: actor.email,
      });

      await manager.save(milestoneEntry);

      return this.toMilestone(savedMilestone);
    });
  }

  async addActivityUpdate(
    slug: string,
    createProjectUpdateDto: CreateProjectUpdateDto,
    actor: ProjectsWriteActor,
  ): Promise<ProjectActivityEntryResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);

    return this.dataSource.transaction(async (manager) => {
      const managedProject =
        (await manager.findOne(ProjectEntity, {
          where: { id: project.id },
        })) ?? project;

      if (createProjectUpdateDto.healthSnapshot) {
        managedProject.health = createProjectUpdateDto.healthSnapshot;
        await manager.save(managedProject);
      }

      const activityEntry = manager.create(ProjectActivityEntryEntity, {
        id: randomUUID(),
        projectId: project.id,
        kind: ProjectActivityKindEnum.Update,
        body: this.normalizeText(createProjectUpdateDto.body),
        healthSnapshot:
          createProjectUpdateDto.healthSnapshot ?? managedProject.health,
        authorName: actor.name,
        authorEmail: actor.email,
      });

      const savedActivityEntry = await manager.save(activityEntry);

      return this.toActivityEntry({
        ...savedActivityEntry,
        comments: [],
        reactions: [],
      });
    });
  }

  async addActivityComment(
    slug: string,
    activityEntryId: string,
    createProjectCommentDto: CreateProjectCommentDto,
    actor: ProjectsWriteActor,
  ): Promise<ProjectActivityCommentResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);
    const activityEntry = await this.findActivityEntryOrThrow(
      project.id,
      activityEntryId,
    );

    const comment = this.projectActivityRepository.createComment({
      id: randomUUID(),
      projectId: project.id,
      activityEntryId: activityEntry.id,
      body: this.normalizeText(createProjectCommentDto.body),
      authorName: actor.name,
      authorEmail: actor.email,
    });

    return this.toActivityComment(
      await this.projectActivityRepository.saveComment(comment),
    );
  }

  async addActivityReaction(
    slug: string,
    activityEntryId: string,
    createProjectReactionDto: CreateProjectReactionDto,
    actor: ProjectsWriteActor,
  ): Promise<ProjectActivityReactionResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);
    const activityEntry = await this.findActivityEntryOrThrow(
      project.id,
      activityEntryId,
    );
    const emoji = this.normalizeText(createProjectReactionDto.emoji);

    if (
      await this.projectActivityRepository.existsReactionByActivityEntryIdAndEmoji(
        activityEntry.id,
        emoji,
      )
    ) {
      throw new ProjectConflictError(
        `Reaction "${emoji}" already exists for this activity entry.`,
      );
    }

    const reaction = this.projectActivityRepository.createReaction({
      id: randomUUID(),
      activityEntryId: activityEntry.id,
      emoji,
      authorName: actor.name,
      authorEmail: actor.email,
    });

    return this.toActivityReaction(
      await this.projectActivityRepository.saveReaction(reaction),
    );
  }

  async addDocumentLink(
    slug: string,
    createProjectDocumentLinkDto: CreateProjectDocumentLinkDto,
  ): Promise<ProjectDocumentResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);

    return this.dataSource.transaction(async (manager) => {
      const managedProject =
        (await manager.findOne(ProjectEntity, {
          where: { id: project.id },
        })) ?? project;

      managedProject.integrations = this.mergeIntegrations(
        managedProject.integrations,
        createProjectDocumentLinkDto.source,
      );
      await manager.save(managedProject);

      const document = manager.create(ProjectDocumentEntity, {
        id: randomUUID(),
        projectId: project.id,
        title: this.normalizeText(createProjectDocumentLinkDto.title),
        kind: ProjectDocumentKindEnum.Reference,
        source: createProjectDocumentLinkDto.source,
        url: this.normalizeText(createProjectDocumentLinkDto.url),
        content: null,
        storageKey: null,
        mimeType: null,
        author: this.normalizeOptionalText(createProjectDocumentLinkDto.author),
        sourceUpdatedAt:
          this.parseTimestamp(createProjectDocumentLinkDto.sourceUpdatedAt) ??
          new Date(),
      });

      return this.toDocument(await manager.save(document));
    });
  }

  async uploadDocument(
    slug: string,
    uploadProjectDocumentDto: UploadProjectDocumentDto,
    file: {
      originalname: string;
      mimetype: string;
      buffer: Buffer;
    },
  ): Promise<ProjectDocumentResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);
    const documentId = randomUUID();
    const kind = this.isMarkdownUpload(file)
      ? ProjectDocumentKindEnum.Markdown
      : ProjectDocumentKindEnum.Upload;
    const storedFile = await this.projectsDocumentStorage.store({
      projectSlug: project.slug,
      documentId,
      originalName: file.originalname,
      mimeType: file.mimetype || 'application/octet-stream',
      buffer: file.buffer,
    });

    try {
      return await this.dataSource.transaction(async (manager) => {
        const managedProject =
          (await manager.findOne(ProjectEntity, {
            where: { id: project.id },
          })) ?? project;

        managedProject.integrations = this.mergeIntegrations(
          managedProject.integrations,
          ProjectIntegrationSource.Local,
        );
        await manager.save(managedProject);

        const document = manager.create(ProjectDocumentEntity, {
          id: documentId,
          projectId: project.id,
          title:
            this.normalizeOptionalText(uploadProjectDocumentDto.title) ??
            this.normalizeText(file.originalname),
          kind,
          source: ProjectIntegrationSource.Local,
          url: null,
          content:
            kind === ProjectDocumentKindEnum.Markdown
              ? file.buffer.toString('utf-8')
              : null,
          storageKey: storedFile.storageKey,
          mimeType: file.mimetype || 'application/octet-stream',
          author: this.normalizeOptionalText(uploadProjectDocumentDto.author),
          sourceUpdatedAt:
            this.parseTimestamp(uploadProjectDocumentDto.sourceUpdatedAt) ??
            new Date(),
        });

        return this.toDocument(await manager.save(document));
      });
    } catch (error) {
      await this.projectsDocumentStorage.delete(storedFile.storageKey);
      throw error;
    }
  }

  async addRepository(
    slug: string,
    createProjectRepositoryDto: CreateProjectRepositoryDto,
  ): Promise<ProjectRepositoryResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);
    const normalizedOrg = this.normalizeText(createProjectRepositoryDto.org);
    const normalizedName = this.normalizeText(createProjectRepositoryDto.name);

    if (
      await this.projectRepositoriesRepository.existsByProjectIdAndName(
        project.id,
        normalizedOrg,
        normalizedName,
      )
    ) {
      throw new ProjectConflictError(
        `Repository "${normalizedOrg}/${normalizedName}" is already linked to this project.`,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const managedProject =
        (await manager.findOne(ProjectEntity, {
          where: { id: project.id },
        })) ?? project;

      managedProject.integrations = this.mergeIntegrations(
        managedProject.integrations,
        ProjectIntegrationSource.GitHub,
      );
      await manager.save(managedProject);

      const repository = manager.create(ProjectRepositoryEntity, {
        id: randomUUID(),
        projectId: project.id,
        org: normalizedOrg,
        name: normalizedName,
        description: this.normalizeText(createProjectRepositoryDto.description),
        stars: createProjectRepositoryDto.stars ?? 0,
        openPrs: createProjectRepositoryDto.openPrs ?? 0,
        defaultBranch: this.normalizeText(createProjectRepositoryDto.defaultBranch),
        url: this.normalizeText(createProjectRepositoryDto.url),
        lastSyncedAt:
          this.parseTimestamp(createProjectRepositoryDto.lastSyncedAt) ?? new Date(),
      });

      return this.toRepository(await manager.save(repository));
    });
  }

  async addArchitectureNote(
    slug: string,
    createProjectArchitectureNoteDto: CreateProjectArchitectureNoteDto,
  ): Promise<ProjectArchitectureNoteResponseDto> {
    const project = await this.findProjectEntityBySlugOrThrow(slug);

    return this.dataSource.transaction(async (manager) => {
      const managedProject =
        (await manager.findOne(ProjectEntity, {
          where: { id: project.id },
        })) ?? project;

      managedProject.integrations = this.mergeIntegrations(
        managedProject.integrations,
        createProjectArchitectureNoteDto.source,
      );
      await manager.save(managedProject);

      const architectureNote = manager.create(ProjectArchitectureNoteEntity, {
        id: randomUUID(),
        projectId: project.id,
        title: this.normalizeText(createProjectArchitectureNoteDto.title),
        summary: this.normalizeText(createProjectArchitectureNoteDto.summary),
        source: createProjectArchitectureNoteDto.source,
        sourceUpdatedAt:
          this.parseTimestamp(createProjectArchitectureNoteDto.sourceUpdatedAt) ??
          new Date(),
      });

      return this.toArchitectureNote(await manager.save(architectureNote));
    });
  }

  private async buildProjectDetailOrThrow(
    slug: string,
  ): Promise<ProjectDetailResponseDto> {
    const project = await this.findBySlug(slug);

    if (!project) {
      throw new ProjectNotFoundError(slug);
    }

    return project;
  }

  private async findProjectEntityBySlugOrThrow(
    slug: string,
  ): Promise<ProjectEntity> {
    const project = await this.projectsRepository.findBySlug(slug);

    if (!project) {
      throw new ProjectNotFoundError(slug);
    }

    return project;
  }

  private async findActivityEntryOrThrow(
    projectId: string,
    activityEntryId: string,
  ): Promise<ProjectActivityEntryEntity> {
    const activityEntry =
      await this.projectActivityRepository.findEntryById(activityEntryId);

    if (!activityEntry || activityEntry.projectId !== projectId) {
      throw new ProjectActivityEntryNotFoundError(activityEntryId);
    }

    return activityEntry;
  }

  private toActivityComment(
    comment: ProjectActivityCommentEntity,
  ): ProjectActivityCommentResponseDto {
    return plainToInstance(
      ProjectActivityCommentResponseDto,
      {
        id: comment.id,
        body: comment.body,
        authorName: comment.authorName,
        authorEmail: comment.authorEmail,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toActivityReaction(
    reaction: ProjectActivityReactionEntity,
  ): ProjectActivityReactionResponseDto {
    return plainToInstance(
      ProjectActivityReactionResponseDto,
      {
        id: reaction.id,
        emoji: reaction.emoji,
        authorName: reaction.authorName,
        authorEmail: reaction.authorEmail,
        createdAt: reaction.createdAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toLead(project: ProjectEntity): ProjectLeadResponseDto {
    return plainToInstance(
      ProjectLeadResponseDto,
      {
        name: project.leadName,
        initials: project.leadInitials,
        email: project.leadEmail,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toLatestActivity(
    project: ProjectEntity,
  ): ProjectLatestActivitySummaryResponseDto | null {
    const [latestActivity] = this.sortActivityEntries(project.activityEntries);

    if (!latestActivity) {
      return null;
    }

    return plainToInstance(
      ProjectLatestActivitySummaryResponseDto,
      {
        health: latestActivity.healthSnapshot,
        authorName: latestActivity.authorName,
        authorEmail: latestActivity.authorEmail,
        occurredAt: latestActivity.occurredAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toActivityEntry(
    activityEntry: ProjectActivityEntryEntity,
  ): ProjectActivityEntryResponseDto {
    return plainToInstance(
      ProjectActivityEntryResponseDto,
      {
        id: activityEntry.id,
        kind: activityEntry.kind,
        body: activityEntry.body,
        healthSnapshot: activityEntry.healthSnapshot,
        authorName: activityEntry.authorName,
        authorEmail: activityEntry.authorEmail,
        occurredAt: activityEntry.occurredAt,
        comments: [...(activityEntry.comments ?? [])]
          .sort((left, right) => left.createdAt.getTime() - right.createdAt.getTime())
          .map((comment) => this.toActivityComment(comment)),
        reactions: [...(activityEntry.reactions ?? [])]
          .sort((left, right) => left.createdAt.getTime() - right.createdAt.getTime())
          .map((reaction) => this.toActivityReaction(reaction)),
      },
      { excludeExtraneousValues: true },
    );
  }

  private toDocument(document: ProjectDocumentEntity): ProjectDocumentResponseDto {
    return plainToInstance(
      ProjectDocumentResponseDto,
      {
        id: document.id,
        title: document.title,
        kind: document.kind,
        source: document.source,
        url: document.url,
        content: document.content,
        author: document.author,
        sourceUpdatedAt: document.sourceUpdatedAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toRepository(
    repository: ProjectRepositoryEntity,
  ): ProjectRepositoryResponseDto {
    return plainToInstance(
      ProjectRepositoryResponseDto,
      {
        id: repository.id,
        org: repository.org,
        name: repository.name,
        description: repository.description,
        stars: repository.stars,
        openPrs: repository.openPrs,
        defaultBranch: repository.defaultBranch,
        url: repository.url,
        lastSyncedAt: repository.lastSyncedAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toArchitectureNote(
    architectureNote: ProjectArchitectureNoteEntity,
  ): ProjectArchitectureNoteResponseDto {
    return plainToInstance(
      ProjectArchitectureNoteResponseDto,
      {
        id: architectureNote.id,
        title: architectureNote.title,
        summary: architectureNote.summary,
        source: architectureNote.source,
        sourceUpdatedAt: architectureNote.sourceUpdatedAt,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toMilestone(
    milestone: ProjectMilestoneEntity,
  ): ProjectMilestoneResponseDto {
    return plainToInstance(
      ProjectMilestoneResponseDto,
      {
        id: milestone.id,
        title: milestone.title,
        description: milestone.description,
        status: milestone.status,
        dueDate: milestone.dueDate,
        completedAt: milestone.completedAt,
        position: milestone.position,
      },
      { excludeExtraneousValues: true },
    );
  }

  private sortActivityEntries(
    activityEntries: ProjectActivityEntryEntity[] = [],
  ): ProjectActivityEntryEntity[] {
    return [...activityEntries].sort(
      (left, right) => right.occurredAt.getTime() - left.occurredAt.getTime(),
    );
  }

  private sortDocuments(documents: ProjectDocumentEntity[] = []): ProjectDocumentEntity[] {
    return [...documents].sort((left, right) => {
      const leftValue = left.sourceUpdatedAt?.getTime() ?? left.createdAt.getTime();
      const rightValue =
        right.sourceUpdatedAt?.getTime() ?? right.createdAt.getTime();

      return rightValue - leftValue;
    });
  }

  private sortRepositories(
    repositories: ProjectRepositoryEntity[] = [],
  ): ProjectRepositoryEntity[] {
    return [...repositories].sort((left, right) => {
      const leftValue = left.lastSyncedAt?.getTime() ?? left.updatedAt.getTime();
      const rightValue = right.lastSyncedAt?.getTime() ?? right.updatedAt.getTime();

      return rightValue - leftValue;
    });
  }

  private sortArchitectureNotes(
    architectureNotes: ProjectArchitectureNoteEntity[] = [],
  ): ProjectArchitectureNoteEntity[] {
    return [...architectureNotes].sort((left, right) => {
      const leftValue =
        left.sourceUpdatedAt?.getTime() ?? left.updatedAt.getTime();
      const rightValue =
        right.sourceUpdatedAt?.getTime() ?? right.updatedAt.getTime();

      return rightValue - leftValue;
    });
  }

  private sortMilestones(
    milestones: ProjectMilestoneEntity[] = [],
  ): ProjectMilestoneEntity[] {
    return [...milestones].sort((left, right) => {
      if (left.position !== right.position) {
        return left.position - right.position;
      }

      return left.createdAt.getTime() - right.createdAt.getTime();
    });
  }

  private normalizeText(value: string): string {
    return value.trim();
  }

  private normalizeOptionalText(value?: string | null): string | null {
    if (!value) {
      return null;
    }

    const normalized = value.trim();

    return normalized === '' ? null : normalized;
  }

  private parseTimestamp(value?: string): Date | null {
    if (!value) {
      return null;
    }

    return new Date(value);
  }

  private mergeIntegrations(
    integrations: ProjectIntegrationSource[] = [],
    integration: ProjectIntegrationSource,
  ): ProjectIntegrationSource[] {
    return integrations.includes(integration)
      ? integrations
      : [...integrations, integration];
  }

  private isMarkdownUpload(file: {
    originalname: string;
    mimetype: string;
  }): boolean {
    return (
      /\.(md|mdx)$/i.test(file.originalname) ||
      file.mimetype === 'text/markdown' ||
      file.mimetype === 'text/x-markdown'
    );
  }
}
