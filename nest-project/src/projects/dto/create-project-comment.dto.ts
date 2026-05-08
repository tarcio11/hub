import { IsString, MinLength } from 'class-validator';

export class CreateProjectCommentDto {
  @IsString()
  @MinLength(1)
  body: string;
}
