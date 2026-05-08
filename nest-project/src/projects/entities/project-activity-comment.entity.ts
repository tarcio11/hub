import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProjectActivityEntryEntity } from './project-activity-entry.entity';
import { ProjectEntity } from './project.entity';

@Entity('project_activity_comments')
@Index('IDX_project_activity_comments_project_id_created_at', [
  'projectId',
  'createdAt',
])
export class ProjectActivityCommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.activityComments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column({ type: 'uuid', nullable: true })
  activityEntryId: string | null;

  @ManyToOne(() => ProjectActivityEntryEntity, (activityEntry) => activityEntry.comments, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'activity_entry_id' })
  activityEntry: ProjectActivityEntryEntity | null;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'varchar', length: 120 })
  authorName: string;

  @Column({ type: 'varchar', length: 255 })
  authorEmail: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
