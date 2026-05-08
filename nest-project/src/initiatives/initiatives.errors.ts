export class InitiativeNotFoundError extends Error {
  constructor(slug: string) {
    super(`Initiative with slug "${slug}" was not found.`);
    this.name = 'InitiativeNotFoundError';
  }
}

export class InitiativeLinkedProjectNotFoundError extends Error {
  constructor(projectSlug: string) {
    super(`Project with slug "${projectSlug}" was not found.`);
    this.name = 'InitiativeLinkedProjectNotFoundError';
  }
}

export class InitiativeConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InitiativeConflictError';
  }
}
