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

describe('Initiatives read API (e2e)', () => {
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

  it('GET /api/v1/initiatives returns initiative summaries', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/initiatives')
      .expect(200);

    expect(response.body).toHaveLength(3);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slug: 'q4-platform-readiness',
          name: 'Prontidao de Plataforma Q4',
          progress: 71,
          blockers: 2,
          owner: expect.objectContaining({
            email: 'tarcio_x@hotmail.com',
          }),
          relatedProject: expect.objectContaining({
            slug: 'infra-platform',
          }),
        }),
      ]),
    );
    expect(response.body[0]).not.toHaveProperty('description');
  });

  it('GET /api/v1/initiatives/:slug returns the aggregate detail payload', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/initiatives/billing-overhaul')
      .expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        slug: 'billing-overhaul',
        name: 'Modernizacao do Faturamento',
        progress: 38,
        documentation: expect.objectContaining({
          markdownContent: null,
        }),
        relatedProject: expect.objectContaining({
          slug: 'billing-api',
        }),
      }),
    );
    expect(response.body.tasks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Fechar trilha fiscal',
          status: 'in-progress',
        }),
      ]),
    );
    expect(response.body.documentation.references).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: 'google-drive',
        }),
      ]),
    );
  });

  it('GET /api/v1/initiatives/:slug returns 404 for an unknown slug', () => {
    return request(app.getHttpServer())
      .get('/api/v1/initiatives/unknown-initiative')
      .expect(404);
  });

  it('GET /api/v1/initiatives repairs the seeded project link invariant', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/initiatives/developer-experience')
      .expect(200);

    expect(response.body.relatedProject).toEqual(
      expect.objectContaining({
        slug: 'infra-platform',
      }),
    );
  });
});
