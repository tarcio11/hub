import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DEFAULT_PROJECTS_WRITE_ACTOR,
  type ProjectsWriteRequest,
} from '../projects-write-actor';

@Injectable()
export class ProjectsWriteAccessGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<ProjectsWriteRequest>();

    request.projectsWriteActor = {
      name:
        this.readHeader(request, 'x-projects-actor-name') ??
        this.configService.get<string>('PROJECTS_WRITE_ACTOR_NAME') ??
        DEFAULT_PROJECTS_WRITE_ACTOR.name,
      email:
        this.readHeader(request, 'x-projects-actor-email') ??
        this.configService.get<string>('PROJECTS_WRITE_ACTOR_EMAIL') ??
        DEFAULT_PROJECTS_WRITE_ACTOR.email,
    };

    return true;
  }

  private readHeader(
    request: ProjectsWriteRequest,
    headerName: string,
  ): string | undefined {
    const header = request.headers[headerName];

    if (Array.isArray(header)) {
      return header[0]?.trim() || undefined;
    }

    if (typeof header === 'string' && header.trim() !== '') {
      return header.trim();
    }

    return undefined;
  }
}
