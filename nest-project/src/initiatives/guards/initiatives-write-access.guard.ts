import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DEFAULT_INITIATIVES_WRITE_ACTOR,
  type InitiativesWriteRequest,
} from '../initiatives-write-actor';

@Injectable()
export class InitiativesWriteAccessGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<InitiativesWriteRequest>();

    request.initiativesWriteActor = {
      name:
        this.readHeader(request, 'x-initiatives-actor-name') ??
        this.configService.get<string>('INITIATIVES_WRITE_ACTOR_NAME') ??
        DEFAULT_INITIATIVES_WRITE_ACTOR.name,
      email:
        this.readHeader(request, 'x-initiatives-actor-email') ??
        this.configService.get<string>('INITIATIVES_WRITE_ACTOR_EMAIL') ??
        DEFAULT_INITIATIVES_WRITE_ACTOR.email,
    };

    return true;
  }

  private readHeader(
    request: InitiativesWriteRequest,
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
