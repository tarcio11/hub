import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from '../../projects/entities/project.entity';
import { InitiativeEntity } from '../entities/initiative.entity';

@Injectable()
export class InitiativesRepository {
  constructor(
    @InjectRepository(InitiativeEntity)
    private readonly initiativesRepository: Repository<InitiativeEntity>,
    @InjectRepository(ProjectEntity)
    private readonly projectsRepository: Repository<ProjectEntity>,
  ) {}

  create(payload: Partial<InitiativeEntity>): InitiativeEntity {
    return this.initiativesRepository.create(payload);
  }

  save(initiative: InitiativeEntity): Promise<InitiativeEntity> {
    return this.initiativesRepository.save(initiative);
  }

  count(): Promise<number> {
    return this.initiativesRepository.count();
  }

  findBySlug(slug: string): Promise<InitiativeEntity | null> {
    return this.initiativesRepository.findOne({ where: { slug } });
  }

  findSummaries(): Promise<InitiativeEntity[]> {
    return this.initiativesRepository
      .createQueryBuilder('initiative')
      .innerJoinAndSelect('initiative.project', 'project')
      .leftJoinAndSelect('initiative.contributors', 'contributor')
      .leftJoinAndSelect('initiative.tasks', 'task')
      .orderBy('initiative.name', 'ASC')
      .addOrderBy('contributor.position', 'ASC')
      .addOrderBy('task.position', 'ASC')
      .getMany();
  }

  findDetailBySlug(slug: string): Promise<InitiativeEntity | null> {
    return this.initiativesRepository
      .createQueryBuilder('initiative')
      .innerJoinAndSelect('initiative.project', 'project')
      .leftJoinAndSelect('initiative.contributors', 'contributor')
      .leftJoinAndSelect('initiative.tasks', 'task')
      .leftJoinAndSelect('task.contributors', 'taskContributor')
      .leftJoinAndSelect('initiative.documentationReferences', 'reference')
      .where('initiative.slug = :slug', { slug })
      .orderBy('contributor.position', 'ASC')
      .addOrderBy('task.position', 'ASC')
      .addOrderBy('taskContributor.position', 'ASC')
      .addOrderBy('reference.position', 'ASC')
      .getOne();
  }

  existsBySlug(slug: string, excludedId?: string): Promise<boolean> {
    const query = this.initiativesRepository
      .createQueryBuilder('initiative')
      .where('initiative.slug = :slug', { slug });

    if (excludedId) {
      query.andWhere('initiative.id != :excludedId', { excludedId });
    }

    return query.getExists();
  }

  findProjectById(projectId: string): Promise<ProjectEntity | null> {
    return this.projectsRepository.findOne({ where: { id: projectId } });
  }

  findProjectBySlug(slug: string): Promise<ProjectEntity | null> {
    return this.projectsRepository.findOne({ where: { slug } });
  }
}
