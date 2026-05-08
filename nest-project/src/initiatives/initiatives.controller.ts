import { Body, Controller, Get, HttpCode, NotFoundException, Param, Post, UseFilters, UseGuards } from '@nestjs/common';
import { CurrentInitiativesActor } from './decorators/current-initiatives-actor.decorator';
import { CreateInitiativeDto } from './dto/create-initiative.dto';
import { InitiativeDetailResponseDto } from './dto/initiative-detail-response.dto';
import { InitiativeSummaryResponseDto } from './dto/initiative-summary-response.dto';
import { InitiativesDomainExceptionFilter } from './filters/initiatives-domain-exception.filter';
import { InitiativesWriteAccessGuard } from './guards/initiatives-write-access.guard';
import type { InitiativesWriteActor } from './initiatives-write-actor';
import { InitiativesService } from './initiatives.service';

@Controller('initiatives')
@UseFilters(InitiativesDomainExceptionFilter)
export class InitiativesController {
  constructor(private readonly initiativesService: InitiativesService) {}

  @Get()
  findAll(): Promise<InitiativeSummaryResponseDto[]> {
    return this.initiativesService.findAll();
  }

  @Get(':slug')
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<InitiativeDetailResponseDto> {
    const initiative = await this.initiativesService.findBySlug(slug);

    if (!initiative) {
      throw new NotFoundException(
        `Initiative with slug "${slug}" was not found.`,
      );
    }

    return initiative;
  }

  @Post()
  @HttpCode(201)
  @UseGuards(InitiativesWriteAccessGuard)
  createInitiative(
    @Body() createInitiativeDto: CreateInitiativeDto,
    @CurrentInitiativesActor() actor: InitiativesWriteActor,
  ): Promise<InitiativeDetailResponseDto> {
    return this.initiativesService.createInitiative(createInitiativeDto, actor);
  }
}
