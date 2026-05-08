import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProjectActivityCommentEntity } from './project-activity-comment.entity';
import { ProjectActivityReactionEntity } from './project-activity-reaction.entity';
import { ProjectActivityKind, ProjectHealthStatus } from './project.enums';
import { ProjectEntity } from './project.entity';

@Entity('project_activity_entries')
@Index('IDX_project_activity_entries_project_id_occurred_at', [
  'projectId',
  'occurredAt',
])
export class ProjectActivityEntryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.activityEntries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column({
    type: 'enum',
    enum: ProjectActivityKind,
    enumName: 'project_activity_kind_enum',
    default: ProjectActivityKind.Update,
  })
  kind: ProjectActivityKind;

  @Column({ type: 'text' })
  body: string;

  @Column({
    type: 'enum',
    enum: ProjectHealthStatus,
    enumName: 'project_health_status_enum',
    nullable: true,
  })
  healthSnapshot: ProjectHealthStatus | null;

  @Column({ type: 'varchar', length: 120 })
  authorName: string;

  @Column({ type: 'varchar', length: 255 })
  authorEmail: string;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  occurredAt: Date;

  @OneToMany(() => ProjectActivityCommentEntity, (comment) => comment.activityEntry)
  comments: ProjectActivityCommentEntity[];

  @OneToMany(() => ProjectActivityReactionEntity, (reaction) => reaction.activityEntry)
  reactions: ProjectActivityReactionEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
