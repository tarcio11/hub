export class ProjectNotFoundError extends Error {
  constructor(slug: string) {
    super(`Project with slug "${slug}" was not found.`);
    this.name = 'ProjectNotFoundError';
  }
}

export class ProjectActivityEntryNotFoundError extends Error {
  constructor(activityEntryId: string) {
    super(`Activity entry "${activityEntryId}" was not found for this project.`);
    this.name = 'ProjectActivityEntryNotFoundError';
  }
}

export class ProjectDocumentNotFoundError extends Error {
  constructor(documentId: string) {
    super(`Document "${documentId}" was not found for this project.`);
    this.name = 'ProjectDocumentNotFoundError';
  }
}

export class ProjectConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProjectConflictError';
  }
}
