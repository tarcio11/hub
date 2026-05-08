import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ProjectIntegrationSource } from '../entities/project.enums';

export class CreateProjectDocumentLinkDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsEnum(ProjectIntegrationSource)
  source: ProjectIntegrationSource;

  @IsUrl()
  @MaxLength(500)
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  author?: string;

  @IsOptional()
  @IsDateString()
  sourceUpdatedAt?: string;
}
