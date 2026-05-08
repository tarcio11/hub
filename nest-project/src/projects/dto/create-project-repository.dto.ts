import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProjectRepositoryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  org: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name: string;

  @IsString()
  @MinLength(3)
  description: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  stars?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  openPrs?: number;

  @IsString()
  @MinLength(1)
  @MaxLength(64)
  defaultBranch: string;

  @IsUrl()
  @MaxLength(500)
  url: string;

  @IsOptional()
  @IsDateString()
  lastSyncedAt?: string;
}
