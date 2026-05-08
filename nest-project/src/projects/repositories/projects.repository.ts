import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from '../entities/project.entity';
import {
  ProjectsListQueryDto,
  ProjectsListSortBy,
  ProjectsListSortDirection,
} from '../dto/projects-list-query.dto';

@Injectable()
export class ProjectsRepository {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly repository: Repository<ProjectEntity>,
  ) {}

  create(payload: Partial<ProjectEntity>): ProjectEntity {
    return this.repository.create(payload);
  }

  save(project: ProjectEntity): Promise<ProjectEntity> {
    return this.repository.save(project);
  }

  count(): Promise<number> {
    return this.repository.count();
  }

  findById(id: string): Promise<ProjectEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  findBySlug(slug: string): Promise<ProjectEntity | null> {
    return this.repository.findOne({ where: { slug } });
  }

  findSummaries(query: ProjectsListQueryDto): Promise<ProjectEntity[]> {
    const projectsQuery = this.repository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.activityEntries', 'activityEntry')
      .leftJoinAndSelect('project.documents', 'document');

    if (query.search) {
      projectsQuery.andWhere(
        '(project.name ILIKE :search OR project.summary ILIKE :search OR project.slug ILIKE :search)',
        { search: `%${query.search}%` },
      );
    }

    if (query.sortBy === ProjectsListSortBy.TargetDate) {
      projectsQuery.orderBy(
        'project.targetDate',
        query.sortDirection === ProjectsListSortDirection.Desc ? 'DESC' : 'ASC',
        'NULLS LAST',
      );
      projectsQuery.addOrderBy('project.name', 'ASC');
    } else {
      projectsQuery.orderBy(
        'project.name',
        query.sortDirection === ProjectsListSortDirection.Desc ? 'DESC' : 'ASC',
      );
    }

    projectsQuery.addOrderBy('activityEntry.occurredAt', 'DESC');

    return projectsQuery.getMany();
  }

  findDetailBySlug(slug: string): Promise<ProjectEntity | null> {
    return this.repository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.activityEntries', 'activityEntry')
      .leftJoinAndSelect('activityEntry.comments', 'comment')
      .leftJoinAndSelect('activityEntry.reactions', 'reaction')
      .leftJoinAndSelect('project.documents', 'document')
      .leftJoinAndSelect('project.repositories', 'repository')
      .leftJoinAndSelect('project.architectureNotes', 'architectureNote')
      .leftJoinAndSelect('project.milestones', 'milestone')
      .where('project.slug = :slug', { slug })
      .orderBy('activityEntry.occurredAt', 'DESC')
      .addOrderBy('comment.createdAt', 'ASC')
      .addOrderBy('document.sourceUpdatedAt', 'DESC')
      .addOrderBy('repository.updatedAt', 'DESC')
      .addOrderBy('architectureNote.sourceUpdatedAt', 'DESC')
      .addOrderBy('milestone.position', 'ASC')
      .getOne();
  }

  async existsBySlug(slug: string, excludedId?: string): Promise<boolean> {
    const query = this.repository
      .createQueryBuilder('project')
      .where('project.slug = :slug', { slug });

    if (excludedId) {
      query.andWhere('project.id != :excludedId', { excludedId });
    }

    return query.getExists();
  }
}
