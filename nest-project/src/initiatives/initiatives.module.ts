import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectEntity } from '../projects/entities/project.entity';
import { InitiativeContributorEntity } from './entities/initiative-contributor.entity';
import { InitiativeDocumentationReferenceEntity } from './entities/initiative-documentation-reference.entity';
import { InitiativeEntity } from './entities/initiative.entity';
import { InitiativeTaskContributorEntity } from './entities/initiative-task-contributor.entity';
import { InitiativeTaskEntity } from './entities/initiative-task.entity';
import { InitiativesDomainExceptionFilter } from './filters/initiatives-domain-exception.filter';
import { InitiativesWriteAccessGuard } from './guards/initiatives-write-access.guard';
import { InitiativesController } from './initiatives.controller';
import { InitiativesRepository } from './repositories/initiatives.repository';
import { InitiativesSeedService } from './seed/initiatives-seed.service';
import { InitiativesService } from './initiatives.service';

const entities = [
  InitiativeEntity,
  InitiativeContributorEntity,
  InitiativeTaskEntity,
  InitiativeTaskContributorEntity,
  InitiativeDocumentationReferenceEntity,
  ProjectEntity,
];

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature(entities)],
  controllers: [InitiativesController],
  providers: [
    InitiativesRepository,
    InitiativesService,
    InitiativesSeedService,
    InitiativesWriteAccessGuard,
    InitiativesDomainExceptionFilter,
  ],
  exports: [InitiativesRepository, InitiativesService],
})
export class InitiativesModule {}

