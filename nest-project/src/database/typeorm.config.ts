import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { InitiativeContributorEntity } from '../initiatives/entities/initiative-contributor.entity';
import { InitiativeDocumentationReferenceEntity } from '../initiatives/entities/initiative-documentation-reference.entity';
import { InitiativeEntity } from '../initiatives/entities/initiative.entity';
import { InitiativeTaskContributorEntity } from '../initiatives/entities/initiative-task-contributor.entity';
import { InitiativeTaskEntity } from '../initiatives/entities/initiative-task.entity';
import { ProjectActivityCommentEntity } from '../projects/entities/project-activity-comment.entity';
import { ProjectActivityEntryEntity } from '../projects/entities/project-activity-entry.entity';
import { ProjectActivityReactionEntity } from '../projects/entities/project-activity-reaction.entity';
import { ProjectArchitectureNoteEntity } from '../projects/entities/project-architecture-note.entity';
import { ProjectDocumentEntity } from '../projects/entities/project-document.entity';
import { ProjectMilestoneEntity } from '../projects/entities/project-milestone.entity';
import { ProjectRepositoryEntity } from '../projects/entities/project-repository.entity';
import { ProjectEntity } from '../projects/entities/project.entity';
import { SnakeNamingStrategy } from './snake-naming.strategy';

type DatabaseEnvironment = {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl: boolean;
  poolSize: number;
  runMigrations: boolean;
};

const entities = [
  ProjectEntity,
  ProjectActivityEntryEntity,
  ProjectActivityCommentEntity,
  ProjectActivityReactionEntity,
  ProjectDocumentEntity,
  ProjectRepositoryEntity,
  ProjectArchitectureNoteEntity,
  ProjectMilestoneEntity,
  InitiativeEntity,
  InitiativeContributorEntity,
  InitiativeTaskEntity,
  InitiativeTaskContributorEntity,
  InitiativeDocumentationReferenceEntity,
];

const migrations = [join(__dirname, '..', 'migrations', '*{.ts,.js}')];

function readDatabaseEnvironmentFromProcess(): DatabaseEnvironment {
  return {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'integra_hub',
    password: process.env.DB_PASSWORD ?? 'integra_hub',
    database: process.env.DB_NAME ?? 'integra_hub',
    ssl: (process.env.DB_SSL ?? 'false') === 'true',
    poolSize: Number.parseInt(process.env.DB_POOL_SIZE ?? '10', 10),
    runMigrations: (process.env.DB_MIGRATIONS_RUN ?? 'false') === 'true',
  };
}

export function buildTypeOrmDataSourceOptions(
  database: DatabaseEnvironment,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: database.host,
    port: database.port,
    username: database.username,
    password: database.password,
    database: database.database,
    entities,
    migrations,
    migrationsTableName: 'typeorm_migrations',
    migrationsRun: database.runMigrations,
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
    extra: {
      max: database.poolSize,
    },
    ssl: database.ssl ? { rejectUnauthorized: false } : false,
  };
}

export function buildTypeOrmModuleOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  return {
    ...buildTypeOrmDataSourceOptions(
      configService.getOrThrow<DatabaseEnvironment>('database'),
    ),
    autoLoadEntities: true,
  };
}

const dataSource = new DataSource(
  buildTypeOrmDataSourceOptions(readDatabaseEnvironmentFromProcess()),
);

export default dataSource;
