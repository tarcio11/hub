import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  InitiativeConflictError,
  InitiativeLinkedProjectNotFoundError,
  InitiativeNotFoundError,
} from '../initiatives.errors';

@Catch(
  InitiativeNotFoundError,
  InitiativeLinkedProjectNotFoundError,
  InitiativeConflictError,
)
export class InitiativesDomainExceptionFilter implements ExceptionFilter {
  catch(
    exception:
      | InitiativeNotFoundError
      | InitiativeLinkedProjectNotFoundError
      | InitiativeConflictError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof InitiativeConflictError) {
      const conflict = new ConflictException(exception.message);
      response.status(conflict.getStatus()).json(conflict.getResponse());
      return;
    }

    const notFound = new NotFoundException(exception.message);
    response.status(notFound.getStatus()).json(notFound.getResponse());
  }
}
