import { Type } from 'class-transformer';
import {
  IsDefined,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { InitiativeHealthStatus } from '../entities/initiative.enums';

class CreateInitiativeOwnerDto {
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

export class CreateInitiativeDto {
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
  @IsEnum(InitiativeHealthStatus)
  health?: InitiativeHealthStatus;

  @IsDefined()
  @ValidateNested()
  @Type(() => CreateInitiativeOwnerDto)
  owner: CreateInitiativeOwnerDto;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  projectSlug: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  targetDate?: string;
}
