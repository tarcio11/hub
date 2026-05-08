export type StoreProjectDocumentInput = {
  projectSlug: string;
  documentId: string;
  originalName: string;
  mimeType: string;
  buffer: Buffer;
};

export type StoredProjectDocument = {
  storageKey: string;
};

export interface ProjectsDocumentStorage {
  store(input: StoreProjectDocumentInput): Promise<StoredProjectDocument>;
  read(storageKey: string): Promise<Buffer | null>;
  delete(storageKey: string): Promise<void>;
}

export const PROJECTS_DOCUMENT_STORAGE = Symbol('PROJECTS_DOCUMENT_STORAGE');
