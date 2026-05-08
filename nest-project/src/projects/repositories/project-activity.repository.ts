import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectActivityCommentEntity } from '../entities/project-activity-comment.entity';
import { ProjectActivityEntryEntity } from '../entities/project-activity-entry.entity';
import { ProjectActivityReactionEntity } from '../entities/project-activity-reaction.entity';

@Injectable()
export class ProjectActivityRepository {
  constructor(
    @InjectRepository(ProjectActivityEntryEntity)
    private readonly entriesRepository: Repository<ProjectActivityEntryEntity>,
    @InjectRepository(ProjectActivityCommentEntity)
    private readonly commentsRepository: Repository<ProjectActivityCommentEntity>,
    @InjectRepository(ProjectActivityReactionEntity)
    private readonly reactionsRepository: Repository<ProjectActivityReactionEntity>,
  ) {}

  createEntry(
    payload: Partial<ProjectActivityEntryEntity>,
  ): ProjectActivityEntryEntity {
    return this.entriesRepository.create(payload);
  }

  saveEntry(
    entry: ProjectActivityEntryEntity,
  ): Promise<ProjectActivityEntryEntity> {
    return this.entriesRepository.save(entry);
  }

  createComment(
    payload: Partial<ProjectActivityCommentEntity>,
  ): ProjectActivityCommentEntity {
    return this.commentsRepository.create(payload);
  }

  saveComment(
    comment: ProjectActivityCommentEntity,
  ): Promise<ProjectActivityCommentEntity> {
    return this.commentsRepository.save(comment);
  }

  createReaction(
    payload: Partial<ProjectActivityReactionEntity>,
  ): ProjectActivityReactionEntity {
    return this.reactionsRepository.create(payload);
  }

  saveReaction(
    reaction: ProjectActivityReactionEntity,
  ): Promise<ProjectActivityReactionEntity> {
    return this.reactionsRepository.save(reaction);
  }

  existsReactionByActivityEntryIdAndEmoji(
    activityEntryId: string,
    emoji: string,
  ): Promise<boolean> {
    return this.reactionsRepository.exists({
      where: { activityEntryId, emoji },
    });
  }

  findEntryById(id: string): Promise<ProjectActivityEntryEntity | null> {
    return this.entriesRepository.findOne({ where: { id } });
  }
}
