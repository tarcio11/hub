export enum ProjectHealthStatus {
  OnTrack = 'on-track',
  AtRisk = 'at-risk',
  OffTrack = 'off-track',
  NoUpdate = 'no-update',
}

export enum ProjectPriority {
  NoPriority = 'no-priority',
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Urgent = 'urgent',
}

export enum ProjectStatus {
  Backlog = 'backlog',
  Planned = 'planned',
  InProgress = 'in-progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

export enum ProjectIntegrationSource {
  GoogleDrive = 'google-drive',
  GitHub = 'github',
  Kanbanize = 'kanbanize',
  Local = 'local',
}

export enum ProjectActivityKind {
  Update = 'update',
  System = 'system',
  Milestone = 'milestone',
}

export enum ProjectDocumentKind {
  Reference = 'reference',
  Markdown = 'markdown',
  Upload = 'upload',
}

export enum ProjectMilestoneStatus {
  Planned = 'planned',
  InProgress = 'in-progress',
  Completed = 'completed',
  Blocked = 'blocked',
}

