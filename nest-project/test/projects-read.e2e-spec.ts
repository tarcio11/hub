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

describe('Projects read API (e2e)', () => {
  let app: INestApplication;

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
  });

  it('GET /api/v1/projects returns project summaries', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/projects')
      .expect(200);

    expect(response.body).toHaveLength(6);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slug: 'auth-service',
          name: 'Servico de Auth',
          documentsCount: 4,
          lead: expect.objectContaining({
            name: 'Tarcio Almeida',
            initials: 'TA',
          }),
          latestActivity: expect.objectContaining({
            authorEmail: 'tarcio_x@hotmail.com',
          }),
        }),
      ]),
    );
    expect(response.body[0]).not.toHaveProperty('description');
  });

  it('GET /api/v1/projects/:slug returns the aggregate detail payload', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/projects/auth-service')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        slug: 'auth-service',
        name: 'Servico de Auth',
        summary:
          'Gerenciamento centralizado de identidade e acesso para todos os produtos internos.',
        latestActivity: expect.objectContaining({
          authorName: 'Tarcio',
          authorEmail: 'tarcio_x@hotmail.com',
        }),
      }),
    );
    expect(response.body.documents).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'markdown',
          source: 'local',
        }),
        expect.objectContaining({
          kind: 'reference',
          source: 'google-drive',
        }),
      ]),
    );
    expect(response.body.repositories).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          org: 'acme',
          name: 'auth-service',
        }),
      ]),
    );
    expect(response.body.architectureNotes).toHaveLength(2);
    expect(response.body.activityEntries[0]).toEqual(
      expect.objectContaining({
        kind: 'update',
        authorName: 'Tarcio',
      }),
    );
  });

  it('GET /api/v1/projects/:slug returns 404 for an unknown slug', () => {
    return request(app.getHttpServer())
      .get('/api/v1/projects/unknown-project')
      .expect(404);
  });

  it('GET /api/v1/projects rejects invalid query values', () => {
    return request(app.getHttpServer())
      .get('/api/v1/projects')
      .query({ sortBy: 'unsupported' })
      .expect(400);
  });
});
