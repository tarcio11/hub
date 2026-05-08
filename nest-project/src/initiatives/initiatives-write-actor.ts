import type { Request } from 'express';

export interface InitiativesWriteActor {
  name: string;
  email: string;
}

export interface InitiativesWriteRequest extends Request {
  initiativesWriteActor?: InitiativesWriteActor;
}

export const DEFAULT_INITIATIVES_WRITE_ACTOR: InitiativesWriteActor = {
  name: 'Perssua Team',
  email: 'initiatives@perssua.local',
};
