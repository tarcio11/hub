import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { InitiativesRepository } from '../repositories/initiatives.repository';
import { seedInitiativesData } from './initiatives.seed';

@Injectable()
export class InitiativesSeedService implements OnApplicationBootstrap {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly initiativesRepository: InitiativesRepository,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.configService.get<string>('app.environment') === 'production') {
      return;
    }

    const initiativesCount = await this.initiativesRepository.count();

    if (initiativesCount > 0) {
      return;
    }

    await seedInitiativesData(this.dataSource);
  }
}
