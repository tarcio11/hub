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
import { InitiativeEntity } from './initiative.entity';

@Entity('initiative_contributors')
@Index('UQ_initiative_contributors_initiative_id_email', ['initiativeId', 'email'], {
  unique: true,
})
@Index('IDX_initiative_contributors_initiative_id_position', ['initiativeId', 'position'])
export class InitiativeContributorEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  initiativeId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 12 })
  initials: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToOne(() => InitiativeEntity, (initiative) => initiative.contributors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'initiative_id' })
  initiative: InitiativeEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
