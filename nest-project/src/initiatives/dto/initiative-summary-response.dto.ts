import { Expose, Type } from 'class-transformer';
import { InitiativeHealthStatus } from '../entities/initiative.enums';

export class InitiativePersonResponseDto {
  @Expose()
  name: string;

  @Expose()
  initials: string;

  @Expose()
  email: string;
}

export class InitiativeRelatedProjectResponseDto {
  @Expose()
  slug: string;

  @Expose()
  name: string;

  @Expose()
  summary: string;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  lead: InitiativePersonResponseDto;

  @Expose()
  targetDate: string | null;

  @Expose()
  progress: number;
}

export class InitiativeSummaryResponseDto {
  @Expose()
  id: string;

  @Expose()
  slug: string;

  @Expose()
  name: string;

  @Expose()
  summary: string;

  @Expose()
  health: InitiativeHealthStatus;

  @Expose()
  progress: number;

  @Expose()
  @Type(() => InitiativePersonResponseDto)
  owner: InitiativePersonResponseDto;

  @Expose()
  targetDate: string | null;

  @Expose()
  blockers: number;

  @Expose()
  contributorsCount: number;

  @Expose()
  @Type(() => InitiativeRelatedProjectResponseDto)
  relatedProject: InitiativeRelatedProjectResponseDto;
}
