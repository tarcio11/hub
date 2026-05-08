import { randomUUID } from 'crypto';
import { Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { ProjectEntity } from '../projects/entities/project.entity';
import { CreateInitiativeDto } from './dto/create-initiative.dto';
import { InitiativeDetailResponseDto } from './dto/initiative-detail-response.dto';
import {
  InitiativePersonResponseDto,
  InitiativeRelatedProjectResponseDto,
  InitiativeSummaryResponseDto,
} from './dto/initiative-summary-response.dto';
import { InitiativeContributorEntity } from './entities/initiative-contributor.entity';
import { InitiativeEntity } from './entities/initiative.entity';
import { InitiativeTaskContributorEntity } from './entities/initiative-task-contributor.entity';
import { InitiativeTaskEntity } from './entities/initiative-task.entity';
import { InitiativeConflictError, InitiativeLinkedProjectNotFoundError } from './initiatives.errors';
import { slugifyInitiativeValue } from './initiatives-slug';
import type { InitiativesWriteActor } from './initiatives-write-actor';
import { InitiativesRepository } from './repositories/initiatives.repository';

@Injectable()
export class InitiativesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly initiativesRepository: InitiativesRepository,
  ) {}

  async findAll(): Promise<InitiativeSummaryResponseDto[]> {
    const initiatives = await this.initiativesRepository.findSummaries();

    return initiatives.map((initiative) =>
      plainToInstance(
        InitiativeSummaryResponseDto,
        {
          id: initiative.id,
          slug: initiative.slug,
          name: initiative.name,
          summary: initiative.summary,
          health: initiative.health,
          progress: this.deriveProgress(initiative.tasks),
          owner: this.toPerson({
            name: initiative.ownerName,
            initials: initiative.ownerInitials,
            email: initiative.ownerEmail,
          }),
          targetDate: initiative.targetDate,
          blockers: initiative.blockers,
          contributorsCount: initiative.contributors?.length ?? 0,
          relatedProject: this.toRelatedProject(initiative.project),
        },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async findBySlug(slug: string): Promise<InitiativeDetailResponseDto | null> {
    const initiative = await this.initiativesRepository.findDetailBySlug(slug);

    if (!initiative) {
      return null;
    }

    return this.toDetailDto(initiative);
  }

  async createInitiative(
    dto: CreateInitiativeDto,
    _actor: InitiativesWriteActor,
  ): Promise<InitiativeDetailResponseDto> {
    const slug = slugifyInitiativeValue(
      this.normalizeText(dto.slug ?? dto.name),
    );

    if (!slug) {
      throw new InitiativeConflictError('Initiative slug cannot be empty.');
    }

    if (await this.initiativesRepository.existsBySlug(slug)) {
      throw new InitiativeConflictError(
        `Initiative with slug "${slug}" already exists.`,
      );
    }

    const project = await this.initiativesRepository.findProjectBySlug(dto.projectSlug);

    if (!project) {
      throw new InitiativeLinkedProjectNotFoundError(dto.projectSlug);
    }

    await this.dataSource.transaction(async (manager) => {
      const initiative = manager.create(InitiativeEntity, {
        id: randomUUID(),
        projectId: project.id,
        slug,
        name: this.normalizeText(dto.name),
        summary: this.normalizeText(dto.summary),
        description: this.normalizeText(dto.description),
        health: dto.health ?? 'no-update' as InitiativeEntity['health'],
        ownerName: this.normalizeText(dto.owner.name),
        ownerInitials: this.normalizeText(dto.owner.initials),
        ownerEmail: this.normalizeText(dto.owner.email),
        targetDate: dto.targetDate ?? null,
        blockers: 0,
        markdownContent: null,
      });

      await manager.save(initiative);
    });

    const created = await this.initiativesRepository.findDetailBySlug(slug);

    if (!created) {
      throw new InitiativeConflictError(
        `Failed to retrieve initiative "${slug}" after creation.`,
      );
    }

    return this.toDetailDto(created);
  }

  private normalizeText(value: string): string {
    return value.trim();
  }

  private toDetailDto(initiative: InitiativeEntity): InitiativeDetailResponseDto {
    const contributors = this.sortContributors(initiative.contributors);
    const tasks = this.sortTasks(initiative.tasks);

    return plainToInstance(
      InitiativeDetailResponseDto,
      {
        id: initiative.id,
        slug: initiative.slug,
        name: initiative.name,
        summary: initiative.summary,
        description: initiative.description,
        health: initiative.health,
        progress: this.deriveProgress(tasks),
        ownerProfile: this.toPerson({
          name: initiative.ownerName,
          initials: initiative.ownerInitials,
          email: initiative.ownerEmail,
        }),
        contributors: contributors.map((contributor) => this.toPerson(contributor)),
        targetDate: initiative.targetDate,
        blockers: initiative.blockers,
        tasks: tasks.map((task) => ({
          id: task.id,
          title: task.title,
          summary: task.summary,
          status: task.status,
          assignee: this.toPerson({
            name: task.assigneeName,
            initials: task.assigneeInitials,
            email: task.assigneeEmail,
          }),
          contributors: this.sortTaskContributors(task.contributors).map(
            (contributor) => this.toPerson(contributor),
          ),
          dueDate: task.dueDate,
          blockers: task.blockers,
        })),
        documentation: {
          markdownContent: initiative.markdownContent,
          references: this.sortDocumentationReferences(
            initiative.documentationReferences,
          ).map((reference) => ({
            id: reference.id,
            title: reference.title,
            source: reference.source,
            url: reference.url,
            updatedAt: reference.updatedAtLabel,
            author: reference.author,
          })),
        },
        relatedProject: this.toRelatedProject(initiative.project),
      },
      { excludeExtraneousValues: true },
    );
  }

  private toPerson(person: {
    name: string;
    initials: string;
    email: string;
  }): InitiativePersonResponseDto {
    return plainToInstance(
      InitiativePersonResponseDto,
      {
        name: person.name,
        initials: person.initials,
        email: person.email,
      },
      { excludeExtraneousValues: true },
    );
  }

  private toRelatedProject(project: ProjectEntity): InitiativeRelatedProjectResponseDto {
    return plainToInstance(
      InitiativeRelatedProjectResponseDto,
      {
        slug: project.slug,
        name: project.name,
        summary: project.summary,
        lead: this.toPerson({
          name: project.leadName,
          initials: project.leadInitials,
          email: project.leadEmail,
        }),
        targetDate: project.targetDate,
        progress: project.progress,
      },
      { excludeExtraneousValues: true },
    );
  }

  private deriveProgress(tasks: InitiativeTaskEntity[] | undefined): number {
    if (!tasks || tasks.length === 0) {
      return 0;
    }

    const completedCount = tasks.filter(
      (task) => task.status === 'completed',
    ).length;
    return Math.round((completedCount / tasks.length) * 100);
  }

  private sortContributors(
    contributors: InitiativeContributorEntity[] | undefined,
  ): InitiativeContributorEntity[] {
    return [...(contributors ?? [])].sort((left, right) => left.position - right.position);
  }

  private sortTasks(tasks: InitiativeTaskEntity[] | undefined): InitiativeTaskEntity[] {
    return [...(tasks ?? [])].sort((left, right) => left.position - right.position);
  }

  private sortTaskContributors(
    contributors: InitiativeTaskContributorEntity[] | undefined,
  ): InitiativeTaskContributorEntity[] {
    return [...(contributors ?? [])].sort((left, right) => left.position - right.position);
  }

  private sortDocumentationReferences(
    references: InitiativeEntity['documentationReferences'] | undefined,
  ) {
    return [...(references ?? [])].sort((left, right) => left.position - right.position);
  }
}
