import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectActivityCommentEntity } from './entities/project-activity-comment.entity';
import { ProjectActivityEntryEntity } from './entities/project-activity-entry.entity';
import { ProjectActivityReactionEntity } from './entities/project-activity-reaction.entity';
import { ProjectArchitectureNoteEntity } from './entities/project-architecture-note.entity';
import { ProjectDocumentEntity } from './entities/project-document.entity';
import { ProjectMilestoneEntity } from './entities/project-milestone.entity';
import { ProjectRepositoryEntity } from './entities/project-repository.entity';
import { ProjectEntity } from './entities/project.entity';
import { ProjectsWriteAccessGuard } from './guards/projects-write-access.guard';
import { ProjectActivityRepository } from './repositories/project-activity.repository';
import { ProjectArchitectureRepository } from './repositories/project-architecture.repository';
import { ProjectDocumentsRepository } from './repositories/project-documents.repository';
import { ProjectMilestonesRepository } from './repositories/project-milestones.repository';
import { ProjectRepositoriesRepository } from './repositories/project-repositories.repository';
import { ProjectsRepository } from './repositories/projects.repository';
import { ProjectsController } from './projects.controller';
import { ProjectsSeedService } from './seed/projects-seed.service';
import { LocalProjectsDocumentStorage } from './storage/local-projects-document-storage.service';
import { PROJECTS_DOCUMENT_STORAGE } from './storage/projects-document-storage';
import { ProjectsService } from './projects.service';

const entities = [
  ProjectEntity,
  ProjectActivityEntryEntity,
  ProjectActivityCommentEntity,
  ProjectActivityReactionEntity,
  ProjectDocumentEntity,
  ProjectRepositoryEntity,
  ProjectArchitectureNoteEntity,
  ProjectMilestoneEntity,
];

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature(entities)],
  controllers: [ProjectsController],
  providers: [
    ProjectsRepository,
    ProjectActivityRepository,
    ProjectDocumentsRepository,
    ProjectRepositoriesRepository,
    ProjectArchitectureRepository,
    ProjectMilestonesRepository,
    ProjectsService,
    ProjectsSeedService,
    ProjectsWriteAccessGuard,
    LocalProjectsDocumentStorage,
    {
      provide: PROJECTS_DOCUMENT_STORAGE,
      useExisting: LocalProjectsDocumentStorage,
    },
  ],
  exports: [
    ProjectsRepository,
    ProjectActivityRepository,
    ProjectDocumentsRepository,
    ProjectRepositoriesRepository,
    ProjectArchitectureRepository,
    ProjectMilestonesRepository,
    ProjectsService,
  ],
})
export class ProjectsModule {}
