jest.mock('pg', () => {
  const { randomUUID } = require('crypto');
  const { DataType, newDb } = require('pg-mem');

  const db = newDb({
    autoCreateForeignKeyIndices: true,
  });

  db.registerExtension('pgcrypto', (schema) => {
    schema.registerFunction({
      name: 'gen_random_uuid',
      returns: DataType.uuid,
      implementation: randomUUID,
    });
  });

  db.public.registerFunction({
    name: 'current_database',
    returns: DataType.text,
    implementation: () => 'pg_mem',
  });
  db.public.registerFunction({
    name: 'version',
    returns: DataType.text,
    implementation: () => 'pg-mem',
  });

  return db.adapters.createPg();
});

import { rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import {
  ClassSerializerInterceptor,
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Projects write API (e2e)', () => {
  let app: INestApplication;
  const storageDirectory = join(
    tmpdir(),
    `projects-write-e2e-${Date.now()}`,
  );
  const actorHeaders = {
    'x-projects-actor-name': 'Tarcio Almeida',
    'x-projects-actor-email': 'tarcio@example.com',
  };

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.API_PREFIX = 'api';
    process.env.API_VERSION = '1';
    process.env.DB_HOST = 'localhost';
    process.env.DB_PORT = '5432';
    process.env.DB_USERNAME = 'integra_hub';
    process.env.DB_PASSWORD = 'integra_hub';
    process.env.DB_NAME = 'integra_hub';
    process.env.DB_MIGRATIONS_RUN = 'true';
    process.env.PROJECTS_DOCUMENTS_STORAGE_DIR = storageDirectory;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    const configService = app.get(ConfigService);
    const reflector = app.get(Reflector);

    app.setGlobalPrefix(configService.getOrThrow<string>('app.apiPrefix'));
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: configService.getOrThrow<string>('app.apiVersion'),
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));

    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await rm(storageDirectory, { recursive: true, force: true });
  });

  it('POST /api/v1/projects creates a project', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects')
      .set(actorHeaders)
      .send({
        name: 'Workspace Search',
        summary: 'Busca unificada para o workspace.',
        description: 'Entrega busca unificada para documentos, projetos e iniciativas.',
        lead: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        slug: 'workspace-search',
        name: 'Workspace Search',
        lead: expect.objectContaining({
          email: 'ana@example.com',
        }),
        latestActivity: expect.objectContaining({
          authorEmail: 'tarcio@example.com',
        }),
      }),
    );
  });

  it('POST /api/v1/projects rejects invalid payloads', () => {
    return request(app.getHttpServer())
      .post('/api/v1/projects')
      .set(actorHeaders)
      .send({
        name: '',
        summary: 'ok',
        description: 'ok',
        lead: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'not-an-email',
        },
      })
      .expect(400);
  });

  it('POST /api/v1/projects returns 409 for duplicate slugs', () => {
    return request(app.getHttpServer())
      .post('/api/v1/projects')
      .set(actorHeaders)
      .send({
        name: 'Servico de Auth',
        slug: 'auth-service',
        summary: 'Resumo duplicado.',
        description: 'Descricao duplicada.',
        lead: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
      })
      .expect(409);
  });

  it('POST /api/v1/projects/:slug/milestones creates a milestone', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/milestones')
      .set(actorHeaders)
      .send({
        title: 'Liberar MFA',
        description: 'Ativar MFA para todos os usuarios internos.',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        title: 'Liberar MFA',
        status: 'planned',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/activity/updates creates an update', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/activity/updates')
      .set(actorHeaders)
      .send({
        body: 'Atualizamos o rollout de MFA para staging.',
        healthSnapshot: 'on-track',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        kind: 'update',
        authorEmail: 'tarcio@example.com',
        healthSnapshot: 'on-track',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/activity/:activityEntryId/comments creates a comment', async () => {
    const detail = await request(app.getHttpServer())
      .get('/api/v1/projects/auth-service')
      .expect(200);
    const activityEntryId = detail.body.activityEntries[0].id;

    const response = await request(app.getHttpServer())
      .post(`/api/v1/projects/auth-service/activity/${activityEntryId}/comments`)
      .set(actorHeaders)
      .send({
        body: 'Comentario adicionado na atividade mais recente.',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        body: 'Comentario adicionado na atividade mais recente.',
        authorEmail: 'tarcio@example.com',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/activity/:activityEntryId/reactions returns 409 on duplicate emoji', async () => {
    const detail = await request(app.getHttpServer())
      .get('/api/v1/projects/auth-service')
      .expect(200);
    const activityEntryId = detail.body.activityEntries[0].id;

    await request(app.getHttpServer())
      .post(`/api/v1/projects/auth-service/activity/${activityEntryId}/reactions`)
      .set(actorHeaders)
      .send({ emoji: ':rocket:' })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/projects/auth-service/activity/${activityEntryId}/reactions`)
      .set(actorHeaders)
      .send({ emoji: ':rocket:' })
      .expect(409);
  });

  it('POST /api/v1/projects/:slug/documents/links creates a linked document', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/documents/links')
      .set(actorHeaders)
      .send({
        title: 'Runbook de incidentes',
        source: 'google-drive',
        url: 'https://drive.google.com/file/d/auth-service-runbook',
        author: 'Ana Costa',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        title: 'Runbook de incidentes',
        kind: 'reference',
        source: 'google-drive',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/documents/uploads stores a markdown upload', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/documents/uploads')
      .set(actorHeaders)
      .field('title', 'Guia de rollout')
      .attach(
        'file',
        Buffer.from('# Guia de rollout\n\nDeploy seguro.'),
        {
          filename: 'guia-rollout.md',
          contentType: 'text/markdown',
        },
      )
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        title: 'Guia de rollout',
        kind: 'markdown',
      }),
    );
    expect(response.body.content).toContain('# Guia de rollout');
  });

  it('POST /api/v1/projects/:slug/repositories creates a repository link', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/repositories')
      .set(actorHeaders)
      .send({
        org: 'acme',
        name: 'auth-worker',
        description: 'Worker de sincronizacao do auth.',
        defaultBranch: 'main',
        url: 'https://github.com/acme/auth-worker',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        org: 'acme',
        name: 'auth-worker',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/architecture-notes creates an architecture note', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/projects/auth-service/architecture-notes')
      .set(actorHeaders)
      .send({
        title: 'MFA rollout',
        summary: 'Sequencia de rollout do MFA por ambiente.',
        source: 'kanbanize',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        title: 'MFA rollout',
        source: 'kanbanize',
      }),
    );
  });

  it('POST /api/v1/projects/:slug/repositories returns 404 for unknown projects', () => {
    return request(app.getHttpServer())
      .post('/api/v1/projects/missing-project/repositories')
      .set(actorHeaders)
      .send({
        org: 'acme',
        name: 'missing',
        description: 'Nao importa.',
        defaultBranch: 'main',
        url: 'https://github.com/acme/missing',
      })
      .expect(404);
  });
});
