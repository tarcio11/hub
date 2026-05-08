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
import { ProjectEntity } from '../../projects/entities/project.entity';
import { InitiativeContributorEntity } from './initiative-contributor.entity';
import { InitiativeDocumentationReferenceEntity } from './initiative-documentation-reference.entity';
import { InitiativeHealthStatus } from './initiative.enums';
import { InitiativeTaskEntity } from './initiative-task.entity';

@Entity('initiatives')
@Index('UQ_initiatives_slug', ['slug'], { unique: true })
@Index('IDX_initiatives_project_id', ['projectId'])
export class InitiativeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  projectId: string;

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
    enum: InitiativeHealthStatus,
    enumName: 'initiative_health_status_enum',
    default: InitiativeHealthStatus.NoUpdate,
  })
  health: InitiativeHealthStatus;

  @Column({ type: 'varchar', length: 120 })
  ownerName: string;

  @Column({ type: 'varchar', length: 12 })
  ownerInitials: string;

  @Column({ type: 'varchar', length: 255 })
  ownerEmail: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  targetDate: string | null;

  @Column({ type: 'int', default: 0 })
  blockers: number;

  @Column({ type: 'text', nullable: true })
  markdownContent: string | null;

  @ManyToOne(() => ProjectEntity, (project) => project.initiatives, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @OneToMany(() => InitiativeContributorEntity, (contributor) => contributor.initiative)
  contributors: InitiativeContributorEntity[];

  @OneToMany(() => InitiativeTaskEntity, (task) => task.initiative)
  tasks: InitiativeTaskEntity[];

  @OneToMany(
    () => InitiativeDocumentationReferenceEntity,
    (reference) => reference.initiative,
  )
  documentationReferences: InitiativeDocumentationReferenceEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
