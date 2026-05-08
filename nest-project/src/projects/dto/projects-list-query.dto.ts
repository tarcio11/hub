import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum ProjectsListSortBy {
  Name = 'name',
  TargetDate = 'targetDate',
}

export enum ProjectsListSortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export class ProjectsListQueryDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : undefined,
  )
  search?: string;

  @IsOptional()
  @IsEnum(ProjectsListSortBy)
  sortBy: ProjectsListSortBy = ProjectsListSortBy.Name;

  @IsOptional()
  @IsEnum(ProjectsListSortDirection)
  sortDirection: ProjectsListSortDirection = ProjectsListSortDirection.Asc;
}

