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
import {
  ProjectDocumentKind,
  ProjectIntegrationSource,
} from './project.enums';
import { ProjectEntity } from './project.entity';

@Entity('project_documents')
@Index('IDX_project_documents_project_id_source', ['projectId', 'source'])
export class ProjectDocumentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.documents, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({
    type: 'enum',
    enum: ProjectDocumentKind,
    enumName: 'project_document_kind_enum',
    default: ProjectDocumentKind.Reference,
  })
  kind: ProjectDocumentKind;

  @Column({
    type: 'enum',
    enum: ProjectIntegrationSource,
    enumName: 'project_integration_source_enum',
  })
  source: ProjectIntegrationSource;

  @Column({ type: 'varchar', length: 500, nullable: true })
  url: string | null;

  @Column({ type: 'text', nullable: true })
  content: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  storageKey: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  mimeType: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  author: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  sourceUpdatedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
