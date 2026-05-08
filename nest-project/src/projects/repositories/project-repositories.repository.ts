import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectRepositoryEntity } from '../entities/project-repository.entity';

@Injectable()
export class ProjectRepositoriesRepository {
  constructor(
    @InjectRepository(ProjectRepositoryEntity)
    private readonly repository: Repository<ProjectRepositoryEntity>,
  ) {}

  create(payload: Partial<ProjectRepositoryEntity>): ProjectRepositoryEntity {
    return this.repository.create(payload);
  }

  save(
    projectRepository: ProjectRepositoryEntity,
  ): Promise<ProjectRepositoryEntity> {
    return this.repository.save(projectRepository);
  }

  existsByProjectIdAndName(
    projectId: string,
    org: string,
    name: string,
  ): Promise<boolean> {
    return this.repository.exists({
      where: { projectId, org, name },
    });
  }

  findByProjectId(projectId: string): Promise<ProjectRepositoryEntity[]> {
    return this.repository.find({
      where: { projectId },
      order: { updatedAt: 'DESC', createdAt: 'DESC' },
    });
  }
}
