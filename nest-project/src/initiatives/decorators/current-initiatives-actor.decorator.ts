import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import {
  DEFAULT_INITIATIVES_WRITE_ACTOR,
  type InitiativesWriteActor,
  type InitiativesWriteRequest,
} from '../initiatives-write-actor';

export const CurrentInitiativesActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): InitiativesWriteActor => {
    const request = context.switchToHttp().getRequest<InitiativesWriteRequest>();

    return request.initiativesWriteActor ?? DEFAULT_INITIATIVES_WRITE_ACTOR;
  },
);
