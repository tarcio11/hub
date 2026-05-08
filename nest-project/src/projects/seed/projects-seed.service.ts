import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { seedProjectsData } from './projects.seed';
import { ProjectsRepository } from '../repositories/projects.repository';

@Injectable()
export class ProjectsSeedService implements OnApplicationBootstrap {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly projectsRepository: ProjectsRepository,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.configService.get<string>('app.environment') === 'production') {
      return;
    }

    const projectsCount = await this.projectsRepository.count();

    if (projectsCount > 0) {
      return;
    }

    await seedProjectsData(this.dataSource);
  }
}

