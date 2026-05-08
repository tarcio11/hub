import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ProjectActivityEntryNotFoundError,
  ProjectConflictError,
  ProjectDocumentNotFoundError,
  ProjectNotFoundError,
} from '../projects.errors';

@Catch(
  ProjectNotFoundError,
  ProjectActivityEntryNotFoundError,
  ProjectDocumentNotFoundError,
  ProjectConflictError,
)
export class ProjectsDomainExceptionFilter implements ExceptionFilter {
  catch(
    exception:
      | ProjectNotFoundError
      | ProjectActivityEntryNotFoundError
      | ProjectDocumentNotFoundError
      | ProjectConflictError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof ProjectConflictError) {
      const conflict = new ConflictException(exception.message);
      response.status(conflict.getStatus()).json(conflict.getResponse());
      return;
    }

    const notFound = new NotFoundException(exception.message);
    response.status(notFound.getStatus()).json(notFound.getResponse());
  }
}
