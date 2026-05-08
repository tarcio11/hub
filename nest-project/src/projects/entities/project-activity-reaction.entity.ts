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

@Entity('project_activity_reactions')
@Index('IDX_project_activity_reactions_entry_id_emoji', ['activityEntryId', 'emoji'])
export class ProjectActivityReactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  activityEntryId: string;

  @ManyToOne(() => ProjectActivityEntryEntity, (activityEntry) => activityEntry.reactions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'activity_entry_id' })
  activityEntry: ProjectActivityEntryEntity;

  @Column({ type: 'varchar', length: 32 })
  emoji: string;

  @Column({ type: 'varchar', length: 120 })
  authorName: string;

  @Column({ type: 'varchar', length: 255 })
  authorEmail: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
