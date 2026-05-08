import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectMilestoneEntity } from '../entities/project-milestone.entity';

@Injectable()
export class ProjectMilestonesRepository {
  constructor(
    @InjectRepository(ProjectMilestoneEntity)
    private readonly repository: Repository<ProjectMilestoneEntity>,
  ) {}

  create(payload: Partial<ProjectMilestoneEntity>): ProjectMilestoneEntity {
    return this.repository.create(payload);
  }

  save(milestone: ProjectMilestoneEntity): Promise<ProjectMilestoneEntity> {
    return this.repository.save(milestone);
  }

  findByProjectId(projectId: string): Promise<ProjectMilestoneEntity[]> {
    return this.repository.find({
      where: { projectId },
      order: { position: 'ASC', createdAt: 'ASC' },
    });
  }
}

