import { Expose, Type } from 'class-transformer';
import {
  ProjectActivityKind,
  ProjectDocumentKind,
  ProjectHealthStatus,
  ProjectIntegrationSource,
  ProjectMilestoneStatus,
  ProjectPriority,
  ProjectStatus,
} from '../entities/project.enums';
import {
  ProjectLatestActivitySummaryResponseDto,
  ProjectLeadResponseDto,
} from './project-summary-response.dto';

export class ProjectActivityReactionResponseDto {
  @Expose()
  id: string;

  @Expose()
  emoji: string;

  @Expose()
  authorName: string;

  @Expose()
  authorEmail: string;

  @Expose()
  createdAt: Date;
}

export class ProjectActivityCommentResponseDto {
  @Expose()
  id: string;

  @Expose()
  body: string;

  @Expose()
  authorName: string;

  @Expose()
  authorEmail: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

export class ProjectActivityEntryResponseDto {
  @Expose()
  id: string;

  @Expose()
  kind: ProjectActivityKind;

  @Expose()
  body: string;

  @Expose()
  healthSnapshot: ProjectHealthStatus | null;

  @Expose()
  authorName: string;

  @Expose()
  authorEmail: string;

  @Expose()
  occurredAt: Date;

  @Expose()
  @Type(() => ProjectActivityCommentResponseDto)
  comments: ProjectActivityCommentResponseDto[];

  @Expose()
  @Type(() => ProjectActivityReactionResponseDto)
  reactions: ProjectActivityReactionResponseDto[];
}

export class ProjectDocumentResponseDto {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  kind: ProjectDocumentKind;

  @Expose()
  source: ProjectIntegrationSource;

  @Expose()
  url: string | null;

  @Expose()
  content: string | null;

  @Expose()
  author: string | null;

  @Expose()
  sourceUpdatedAt: Date | null;
}

export class ProjectRepositoryResponseDto {
  @Expose()
  id: string;

  @Expose()
  org: string;

  @Expose()
  name: string;

  @Expose()
  description: string;

  @Expose()
  stars: number;

  @Expose()
  openPrs: number;

  @Expose()
  defaultBranch: string;

  @Expose()
  url: string;

  @Expose()
  lastSyncedAt: Date | null;
}

export class ProjectArchitectureNoteResponseDto {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  summary: string;

  @Expose()
  source: ProjectIntegrationSource;

  @Expose()
  sourceUpdatedAt: Date | null;
}

export class ProjectMilestoneResponseDto {
  @Expose()
  id: string;

  @Expose()
  title: string;

  @Expose()
  description: string | null;

  @Expose()
  status: ProjectMilestoneStatus;

  @Expose()
  dueDate: string | null;

  @Expose()
  completedAt: Date | null;

  @Expose()
  position: number;
}

export class ProjectDetailResponseDto {
  @Expose()
  id: string;

  @Expose()
  createdAt: Date;

  @Expose()
  slug: string;

  @Expose()
  name: string;

  @Expose()
  summary: string;

  @Expose()
  description: string;

  @Expose()
  health: ProjectHealthStatus;

  @Expose()
  priority: ProjectPriority;

  @Expose()
  status: ProjectStatus;

  @Expose()
  progress: number;

  @Expose()
  targetDate: string | null;

  @Expose()
  issuesCount: number;

  @Expose()
  integrations: ProjectIntegrationSource[];

  @Expose()
  @Type(() => ProjectLeadResponseDto)
  lead: ProjectLeadResponseDto;

  @Expose()
  @Type(() => ProjectLatestActivitySummaryResponseDto)
  latestActivity: ProjectLatestActivitySummaryResponseDto | null;

  @Expose()
  @Type(() => ProjectActivityEntryResponseDto)
  activityEntries: ProjectActivityEntryResponseDto[];

  @Expose()
  @Type(() => ProjectDocumentResponseDto)
  documents: ProjectDocumentResponseDto[];

  @Expose()
  @Type(() => ProjectRepositoryResponseDto)
  repositories: ProjectRepositoryResponseDto[];

  @Expose()
  @Type(() => ProjectArchitectureNoteResponseDto)
  architectureNotes: ProjectArchitectureNoteResponseDto[];

  @Expose()
  @Type(() => ProjectMilestoneResponseDto)
  milestones: ProjectMilestoneResponseDto[];
}
