import type { Request } from 'express';

export interface ProjectsWriteActor {
  name: string;
  email: string;
}

export interface ProjectsWriteRequest extends Request {
  projectsWriteActor?: ProjectsWriteActor;
}

export const DEFAULT_PROJECTS_WRITE_ACTOR: ProjectsWriteActor = {
  name: 'Perssua Team',
  email: 'projects@perssua.local',
};
