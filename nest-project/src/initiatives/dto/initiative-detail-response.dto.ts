import { Expose, Type } from 'class-transformer';
import { ProjectIntegrationSource } from '../../projects/entities/project.enums';
import {
  InitiativePersonResponseDto,
  InitiativeRelatedProjectResponseDto,
} from './initiative-summary-response.dto';
import { InitiativeHealthStatus, InitiativeTaskStatus } from '../entities/initiative.enums';

export class InitiativeTaskResponseDto {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  summary: string;

  @Expose()
  status: InitiativeTaskStatus;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  assignee: InitiativePersonResponseDto;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  contributors: InitiativePersonResponseDto[];

  @Expose()
  dueDate: string | null;

  @Expose()
  blockers: string[];
}

export class InitiativeDocumentationReferenceResponseDto {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  source: ProjectIntegrationSource;

  @Expose()
  url: string;

  @Expose()
  updatedAt: string;

  @Expose()
  author: string | null;
}

export class InitiativeDocumentationResponseDto {
  @Expose()
  markdownContent: string | null;

  @Expose()
  @Type(() => InitiativeDocumentationReferenceResponseDto)
  references: InitiativeDocumentationReferenceResponseDto[];
}

export class InitiativeDetailResponseDto {
  @Expose()
  id: string;

  @Expose()
  slug: string;

  @Expose()
  name: string;

  @Expose()
  summary: string;

  @Expose()
  description: string;

  @Expose()
  health: InitiativeHealthStatus;

  @Expose()
  progress: number;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  ownerProfile: InitiativePersonResponseDto;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  contributors: InitiativePersonResponseDto[];

  @Expose()
  targetDate: string | null;

  @Expose()
  blockers: number;

  @Expose()
  @Type(() => InitiativeTaskResponseDto)
  tasks: InitiativeTaskResponseDto[];

  @Expose()
  @Type(() => InitiativeDocumentationResponseDto)
  documentation: InitiativeDocumentationResponseDto;

  @Expose()
  @Type(() => InitiativeRelatedProjectResponseDto)
  relatedProject: InitiativeRelatedProjectResponseDto;
}
