import { Expose, Type } from 'class-transformer';
import {
  ProjectHealthStatus,
  ProjectPriority,
} from '../entities/project.enums';

export class ProjectLeadResponseDto {
  @Expose()
  name: string;

  @Expose()
  initials: string;

  @Expose()
  email: string;
}

export class ProjectLatestActivitySummaryResponseDto {
  @Expose()
  health: ProjectHealthStatus | null;

  @Expose()
  authorName: string;

  @Expose()
  authorEmail: string;

  @Expose()
  occurredAt: Date;
}

export class ProjectSummaryResponseDto {
  @Expose()
  id: string;

  @Expose()
  slug: string;

  @Expose()
  name: string;

  @Expose()
  summary: string;

  @Expose()
  health: ProjectHealthStatus;

  @Expose()
  priority: ProjectPriority;

  @Expose()
  progress: number;

  @Expose()
  targetDate: string | null;

  @Expose()
  documentsCount: number;

  @Expose()
  @Type(() => ProjectLeadResponseDto)
  lead: ProjectLeadResponseDto;

  @Expose()
  @Type(() => ProjectLatestActivitySummaryResponseDto)
  latestActivity: ProjectLatestActivitySummaryResponseDto | null;
}

