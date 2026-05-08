import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import {
  DEFAULT_PROJECTS_WRITE_ACTOR,
  type ProjectsWriteActor,
  type ProjectsWriteRequest,
} from '../projects-write-actor';

export const CurrentProjectsActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): ProjectsWriteActor => {
    const request = context.switchToHttp().getRequest<ProjectsWriteRequest>();

    return request.projectsWriteActor ?? DEFAULT_PROJECTS_WRITE_ACTOR;
  },
);
