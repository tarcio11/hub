import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InitiativeEntity } from '../../initiatives/entities/initiative.entity';
import { ProjectActivityCommentEntity } from './project-activity-comment.entity';
import { ProjectActivityEntryEntity } from './project-activity-entry.entity';
import { ProjectArchitectureNoteEntity } from './project-architecture-note.entity';
import { ProjectDocumentEntity } from './project-document.entity';
import {
  ProjectHealthStatus,
  ProjectIntegrationSource,
  ProjectPriority,
  ProjectStatus,
} from './project.enums';
import { ProjectMilestoneEntity } from './project-milestone.entity';
import { ProjectRepositoryEntity } from './project-repository.entity';

@Entity('projects')
@Index('UQ_projects_slug', ['slug'], { unique: true })
@Index('IDX_projects_status', ['status'])
export class ProjectEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  slug: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: ProjectHealthStatus,
    enumName: 'project_health_status_enum',
    default: ProjectHealthStatus.NoUpdate,
  })
  health: ProjectHealthStatus;

  @Column({
    type: 'enum',
    enum: ProjectPriority,
    enumName: 'project_priority_enum',
    default: ProjectPriority.NoPriority,
  })
  priority: ProjectPriority;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    enumName: 'project_status_enum',
    default: ProjectStatus.Backlog,
  })
  status: ProjectStatus;

  @Column({ type: 'int', default: 0 })
  progress: number;

  @Column({ type: 'varchar', length: 120 })
  leadName: string;

  @Column({ type: 'varchar', length: 12 })
  leadInitials: string;

  @Column({ type: 'varchar', length: 255 })
  leadEmail: string;

  @Column({ type: 'date', nullable: true })
  targetDate: string | null;

  @Column({ type: 'int', default: 0 })
  issuesCount: number;

  @Column({
    type: 'varchar',
    length: 32,
    array: true,
    default: () => "'{}'",
  })
  integrations: ProjectIntegrationSource[];

  @OneToMany(() => ProjectActivityEntryEntity, (activityEntry) => activityEntry.project)
  activityEntries: ProjectActivityEntryEntity[];

  @OneToMany(
    () => ProjectActivityCommentEntity,
    (activityComment) => activityComment.project,
  )
  activityComments: ProjectActivityCommentEntity[];

  @OneToMany(() => ProjectDocumentEntity, (document) => document.project)
  documents: ProjectDocumentEntity[];

  @OneToMany(() => ProjectRepositoryEntity, (repository) => repository.project)
  repositories: ProjectRepositoryEntity[];

  @OneToMany(
    () => ProjectArchitectureNoteEntity,
    (architectureNote) => architectureNote.project,
  )
  architectureNotes: ProjectArchitectureNoteEntity[];

  @OneToMany(() => ProjectMilestoneEntity, (milestone) => milestone.project)
  milestones: ProjectMilestoneEntity[];

  @OneToMany(() => InitiativeEntity, (initiative) => initiative.project)
  initiatives: InitiativeEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
