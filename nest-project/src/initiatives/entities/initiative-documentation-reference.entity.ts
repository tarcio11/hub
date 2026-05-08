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
import { ProjectIntegrationSource } from '../../projects/entities/project.enums';
import { InitiativeEntity } from './initiative.entity';

@Entity('initiative_documentation_references')
@Index('IDX_initiative_documentation_references_initiative_id_source', [
  'initiativeId',
  'source',
])
@Index('IDX_initiative_documentation_references_initiative_id_position', [
  'initiativeId',
  'position',
])
export class InitiativeDocumentationReferenceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  initiativeId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({
    type: 'enum',
    enum: ProjectIntegrationSource,
    enumName: 'project_integration_source_enum',
  })
  source: ProjectIntegrationSource;

  @Column({ type: 'varchar', length: 500 })
  url: string;

  @Column({ type: 'varchar', length: 120 })
  updatedAtLabel: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  author: string | null;

  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToOne(
    () => InitiativeEntity,
    (initiative) => initiative.documentationReferences,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({ name: 'initiative_id' })
  initiative: InitiativeEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
