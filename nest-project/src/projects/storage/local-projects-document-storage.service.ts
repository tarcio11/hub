import { Injectable } from '@nestjs/common';
import { mkdir, readFile, rm, writeFile } from 'fs/promises';
import { basename, dirname, join } from 'path';
import type {
  ProjectsDocumentStorage,
  StoreProjectDocumentInput,
  StoredProjectDocument,
} from './projects-document-storage';

@Injectable()
export class LocalProjectsDocumentStorage
  implements ProjectsDocumentStorage
{
  private readonly baseDirectory =
    process.env.PROJECTS_DOCUMENTS_STORAGE_DIR ??
    join(process.cwd(), '.tmp', 'project-documents');

  async store(
    input: StoreProjectDocumentInput,
  ): Promise<StoredProjectDocument> {
    const safeName = sanitizeFileName(input.originalName);
    const storageKey = join(
      input.projectSlug,
      `${input.documentId}-${safeName || 'upload.bin'}`,
    );
    const absolutePath = join(this.baseDirectory, storageKey);

    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, input.buffer);

    return { storageKey };
  }

  async read(storageKey: string): Promise<Buffer | null> {
    try {
      return await readFile(join(this.baseDirectory, storageKey));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }

      throw error;
    }
  }

  async delete(storageKey: string): Promise<void> {
    try {
      await rm(join(this.baseDirectory, storageKey), { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return;
      }

      throw error;
    }
  }
}

function sanitizeFileName(value: string): string {
  return basename(value)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
