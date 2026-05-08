import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ProjectIntegrationSource } from '../entities/project.enums';

export class CreateProjectArchitectureNoteDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsString()
  @MinLength(3)
  summary: string;

  @IsEnum(ProjectIntegrationSource)
  source: ProjectIntegrationSource;

  @IsOptional()
  @IsDateString()
  sourceUpdatedAt?: string;
}
