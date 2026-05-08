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
import { InitiativeTaskEntity } from './initiative-task.entity';

@Entity('initiative_task_contributors')
@Index('UQ_initiative_task_contributors_task_id_email', ['taskId', 'email'], {
  unique: true,
})
@Index('IDX_initiative_task_contributors_task_id_position', ['taskId', 'position'])
export class InitiativeTaskContributorEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  taskId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 12 })
  initials: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToOne(() => InitiativeTaskEntity, (task) => task.contributors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task: InitiativeTaskEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
