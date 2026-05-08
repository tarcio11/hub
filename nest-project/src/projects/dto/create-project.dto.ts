import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  ProjectHealthStatus,
  ProjectIntegrationSource,
  ProjectPriority,
  ProjectStatus,
} from '../entities/project.enums';

class CreateProjectLeadDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsString()
  @MinLength(1)
  @MaxLength(12)
  initials: string;

  @IsEmail()
  @MaxLength(255)
  email: string;
}

export class CreateProjectDto {
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  slug?: string;

  @IsString()
  @MinLength(3)
  summary: string;

  @IsString()
  @MinLength(3)
  description: string;

  @IsOptional()
  @IsEnum(ProjectHealthStatus)
  health?: ProjectHealthStatus;

  @IsOptional()
  @IsEnum(ProjectPriority)
  priority?: ProjectPriority;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progress?: number;

  @ValidateNested()
  @Type(() => CreateProjectLeadDto)
  lead: CreateProjectLeadDto;

  @IsOptional()
  @IsDateString()
  targetDate?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  issuesCount?: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(ProjectIntegrationSource, { each: true })
  integrations?: ProjectIntegrationSource[];
}
