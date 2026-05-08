import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectArchitectureNoteEntity } from '../entities/project-architecture-note.entity';

@Injectable()
export class ProjectArchitectureRepository {
  constructor(
    @InjectRepository(ProjectArchitectureNoteEntity)
    private readonly repository: Repository<ProjectArchitectureNoteEntity>,
  ) {}

  create(
    payload: Partial<ProjectArchitectureNoteEntity>,
  ): ProjectArchitectureNoteEntity {
    return this.repository.create(payload);
  }

  save(
    architectureNote: ProjectArchitectureNoteEntity,
  ): Promise<ProjectArchitectureNoteEntity> {
    return this.repository.save(architectureNote);
  }

  findByProjectId(projectId: string): Promise<ProjectArchitectureNoteEntity[]> {
    return this.repository.find({
      where: { projectId },
      order: { sourceUpdatedAt: 'DESC', createdAt: 'DESC' },
    });
  }
}

