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
import { ProjectIntegrationSource } from './project.enums';
import { ProjectEntity } from './project.entity';

@Entity('project_architecture_notes')
@Index('IDX_project_architecture_notes_project_id_updated_at', [
  'projectId',
  'sourceUpdatedAt',
])
export class ProjectArchitectureNoteEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.architectureNotes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({
    type: 'enum',
    enum: ProjectIntegrationSource,
    enumName: 'project_integration_source_enum',
  })
  source: ProjectIntegrationSource;

  @Column({ type: 'timestamptz', nullable: true })
  sourceUpdatedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
