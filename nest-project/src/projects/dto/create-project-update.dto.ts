import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ProjectHealthStatus } from '../entities/project.enums';

export class CreateProjectUpdateDto {
  @IsString()
  @MinLength(3)
  body: string;

  @IsOptional()
  @IsEnum(ProjectHealthStatus)
  healthSnapshot?: ProjectHealthStatus;
}
