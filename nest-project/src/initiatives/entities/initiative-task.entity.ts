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
import { InitiativeTaskContributorEntity } from './initiative-task-contributor.entity';
import { InitiativeEntity } from './initiative.entity';
import { InitiativeTaskStatus } from './initiative.enums';

@Entity('initiative_tasks')
@Index('IDX_initiative_tasks_initiative_id_position', ['initiativeId', 'position'])
@Index('IDX_initiative_tasks_initiative_id_status', ['initiativeId', 'status'])
export class InitiativeTaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  initiativeId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({
    type: 'enum',
    enum: InitiativeTaskStatus,
    enumName: 'initiative_task_status_enum',
    default: InitiativeTaskStatus.Planned,
  })
  status: InitiativeTaskStatus;

  @Column({ type: 'varchar', length: 120 })
  assigneeName: string;

  @Column({ type: 'varchar', length: 12 })
  assigneeInitials: string;

  @Column({ type: 'varchar', length: 255 })
  assigneeEmail: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  dueDate: string | null;

  @Column({
    type: 'text',
    array: true,
    default: () => "'{}'",
  })
  blockers: string[];

  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToOne(() => InitiativeEntity, (initiative) => initiative.tasks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'initiative_id' })
  initiative: InitiativeEntity;

  @OneToMany(
    () => InitiativeTaskContributorEntity,
    (contributor) => contributor.task,
  )
  contributors: InitiativeTaskContributorEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
