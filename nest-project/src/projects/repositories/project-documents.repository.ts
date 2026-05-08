import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectDocumentEntity } from '../entities/project-document.entity';

@Injectable()
export class ProjectDocumentsRepository {
  constructor(
    @InjectRepository(ProjectDocumentEntity)
    private readonly repository: Repository<ProjectDocumentEntity>,
  ) {}

  create(payload: Partial<ProjectDocumentEntity>): ProjectDocumentEntity {
    return this.repository.create(payload);
  }

  save(document: ProjectDocumentEntity): Promise<ProjectDocumentEntity> {
    return this.repository.save(document);
  }

  findById(id: string): Promise<ProjectDocumentEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  findByProjectId(projectId: string): Promise<ProjectDocumentEntity[]> {
    return this.repository.find({
      where: { projectId },
      order: { sourceUpdatedAt: 'DESC', createdAt: 'DESC' },
    });
  }
}
