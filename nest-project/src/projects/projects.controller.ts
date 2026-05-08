import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentProjectsActor } from './decorators/current-projects-actor.decorator';
import { CreateProjectArchitectureNoteDto } from './dto/create-project-architecture-note.dto';
import { CreateProjectCommentDto } from './dto/create-project-comment.dto';
import { CreateProjectDocumentLinkDto } from './dto/create-project-document-link.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { CreateProjectMilestoneDto } from './dto/create-project-milestone.dto';
import { CreateProjectReactionDto } from './dto/create-project-reaction.dto';
import { CreateProjectRepositoryDto } from './dto/create-project-repository.dto';
import { CreateProjectUpdateDto } from './dto/create-project-update.dto';
import { ProjectDetailResponseDto } from './dto/project-detail-response.dto';
import { ProjectsListQueryDto } from './dto/projects-list-query.dto';
import { ProjectSummaryResponseDto } from './dto/project-summary-response.dto';
import { UploadProjectDocumentDto } from './dto/upload-project-document.dto';
import { ProjectsDomainExceptionFilter } from './filters/projects-domain-exception.filter';
import { ProjectsWriteAccessGuard } from './guards/projects-write-access.guard';
import { ProjectsService } from './projects.service';
import type { ProjectsWriteActor } from './projects-write-actor';

@Controller('projects')
@UseFilters(ProjectsDomainExceptionFilter)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll(
    @Query() query: ProjectsListQueryDto,
  ): Promise<ProjectSummaryResponseDto[]> {
    return this.projectsService.findAll(query);
  }

  @Get(':slug')
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<ProjectDetailResponseDto> {
    const project = await this.projectsService.findBySlug(slug);

    if (!project) {
      throw new NotFoundException(`Project with slug "${slug}" was not found.`);
    }

    return project;
  }

  @Post()
  @UseGuards(ProjectsWriteAccessGuard)
  createProject(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentProjectsActor() actor: ProjectsWriteActor,
  ): Promise<ProjectDetailResponseDto> {
    return this.projectsService.createProject(createProjectDto, actor);
  }

  @Post(':slug/milestones')
  @UseGuards(ProjectsWriteAccessGuard)
  createMilestone(
    @Param('slug') slug: string,
    @Body() createProjectMilestoneDto: CreateProjectMilestoneDto,
    @CurrentProjectsActor() actor: ProjectsWriteActor,
  ) {
    return this.projectsService.addMilestone(
      slug,
      createProjectMilestoneDto,
      actor,
    );
  }

  @Post(':slug/activity/updates')
  @UseGuards(ProjectsWriteAccessGuard)
  createActivityUpdate(
    @Param('slug') slug: string,
    @Body() createProjectUpdateDto: CreateProjectUpdateDto,
    @CurrentProjectsActor() actor: ProjectsWriteActor,
  ) {
    return this.projectsService.addActivityUpdate(
      slug,
      createProjectUpdateDto,
      actor,
    );
  }

  @Post(':slug/activity/:activityEntryId/comments')
  @UseGuards(ProjectsWriteAccessGuard)
  createActivityComment(
    @Param('slug') slug: string,
    @Param('activityEntryId') activityEntryId: string,
    @Body() createProjectCommentDto: CreateProjectCommentDto,
    @CurrentProjectsActor() actor: ProjectsWriteActor,
  ) {
    return this.projectsService.addActivityComment(
      slug,
      activityEntryId,
      createProjectCommentDto,
      actor,
    );
  }

  @Post(':slug/activity/:activityEntryId/reactions')
  @UseGuards(ProjectsWriteAccessGuard)
  createActivityReaction(
    @Param('slug') slug: string,
    @Param('activityEntryId') activityEntryId: string,
    @Body() createProjectReactionDto: CreateProjectReactionDto,
    @CurrentProjectsActor() actor: ProjectsWriteActor,
  ) {
    return this.projectsService.addActivityReaction(
      slug,
      activityEntryId,
      createProjectReactionDto,
      actor,
    );
  }

  @Post(':slug/documents/links')
  @UseGuards(ProjectsWriteAccessGuard)
  createDocumentLink(
    @Param('slug') slug: string,
    @Body() createProjectDocumentLinkDto: CreateProjectDocumentLinkDto,
  ) {
    return this.projectsService.addDocumentLink(slug, createProjectDocumentLinkDto);
  }

  @Post(':slug/documents/uploads')
  @UseGuards(ProjectsWriteAccessGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadDocument(
    @Param('slug') slug: string,
    @Body() uploadProjectDocumentDto: UploadProjectDocumentDto,
    @UploadedFile()
    file?: {
      originalname: string;
      mimetype: string;
      buffer: Buffer;
    },
  ) {
    if (!file) {
      throw new BadRequestException('A file upload is required.');
    }

    return this.projectsService.uploadDocument(
      slug,
      uploadProjectDocumentDto,
      file,
    );
  }

  @Post(':slug/repositories')
  @UseGuards(ProjectsWriteAccessGuard)
  createRepositoryLink(
    @Param('slug') slug: string,
    @Body() createProjectRepositoryDto: CreateProjectRepositoryDto,
  ) {
    return this.projectsService.addRepository(slug, createProjectRepositoryDto);
  }

  @Post(':slug/architecture-notes')
  @UseGuards(ProjectsWriteAccessGuard)
  createArchitectureNote(
    @Param('slug') slug: string,
    @Body() createProjectArchitectureNoteDto: CreateProjectArchitectureNoteDto,
  ) {
    return this.projectsService.addArchitectureNote(
      slug,
      createProjectArchitectureNoteDto,
    );
  }
}
