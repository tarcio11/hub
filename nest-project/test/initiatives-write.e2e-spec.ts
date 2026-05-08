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

describe('Initiatives write API (e2e)', () => {
  let app: INestApplication;
  const actorHeaders = {
    'x-initiatives-actor-name': 'Tarcio Almeida',
    'x-initiatives-actor-email': 'tarcio@example.com',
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

  it('POST /api/v1/initiatives creates an initiative linked to an existing project', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Plataforma de Observabilidade',
        summary: 'Melhorar rastreabilidade de requests na plataforma.',
        description: 'Implanta tracing distribuido e dashboards de SLO.',
        owner: {
          name: 'Tarcio Almeida',
          initials: 'TA',
          email: 'tarcio@example.com',
        },
        projectSlug: 'auth-service',
      })
      .expect(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        slug: 'plataforma-de-observabilidade',
        name: 'Plataforma de Observabilidade',
        progress: 0,
        tasks: [],
        documentation: expect.objectContaining({
          markdownContent: null,
          references: [],
        }),
        relatedProject: expect.objectContaining({
          slug: 'auth-service',
        }),
      }),
    );
  });

  it('POST /api/v1/initiatives normalizes slug from name', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Integracao com SSO',
        summary: 'Resumo da integracao com SSO.',
        description: 'Descricao detalhada da integracao.',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
        projectSlug: 'billing-api',
      })
      .expect(201);

    expect(response.body.slug).toBe('integracao-com-sso');
  });

  it('POST /api/v1/initiatives uses explicit slug when provided', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa com Slug Explicito',
        slug: 'meu-slug-customizado',
        summary: 'Resumo.',
        description: 'Descricao.',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
        projectSlug: 'design-system',
      })
      .expect(201);

    expect(response.body.slug).toBe('meu-slug-customizado');
  });

  it('POST /api/v1/initiatives returns 400 for invalid payloads', () => {
    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: '',
        summary: 'ok',
        description: 'ok',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'not-an-email',
        },
        projectSlug: 'auth-service',
      })
      .expect(400);
  });

  it('POST /api/v1/initiatives returns 400 when owner is missing', () => {
    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa Sem Owner',
        summary: 'Resumo.',
        description: 'Descricao.',
        projectSlug: 'auth-service',
      })
      .expect(400);
  });

  it('POST /api/v1/initiatives returns 400 when projectSlug is missing', () => {
    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa Sem Projeto',
        summary: 'Resumo.',
        description: 'Descricao.',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
      })
      .expect(400);
  });

  it('POST /api/v1/initiatives returns 404 when linked project does not exist', () => {
    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa Projeto Inexistente',
        summary: 'Resumo.',
        description: 'Descricao.',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
        projectSlug: 'projeto-que-nao-existe',
      })
      .expect(404);
  });

  it('POST /api/v1/initiatives returns 409 for duplicate slugs', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa Duplicada',
        slug: 'slug-duplicado',
        summary: 'Primeira criacao.',
        description: 'Descricao da primeira criacao.',
        owner: {
          name: 'Ana Costa',
          initials: 'AC',
          email: 'ana@example.com',
        },
        projectSlug: 'auth-service',
      })
      .expect(201);

    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Outra Iniciativa Duplicada',
        slug: 'slug-duplicado',
        summary: 'Segunda criacao.',
        description: 'Descricao da segunda criacao.',
        owner: {
          name: 'Maria Silva',
          initials: 'MS',
          email: 'maria@example.com',
        },
        projectSlug: 'auth-service',
      })
      .expect(409);
  });

  it('POST /api/v1/initiatives rejects seeded initiative slug as duplicate', () => {
    return request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Q4 Platform Readiness',
        slug: 'q4-platform-readiness',
        summary: 'Tentativa de slug duplicado.',
        description: 'Descricao.',
        owner: {
          name: 'Tarcio Almeida',
          initials: 'TA',
          email: 'tarcio@example.com',
        },
        projectSlug: 'infra-platform',
      })
      .expect(409);
  });

  it('POST /api/v1/initiatives created initiative is fetchable by slug', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/initiatives')
      .set(actorHeaders)
      .send({
        name: 'Iniciativa Buscavel',
        slug: 'iniciativa-buscavel',
        summary: 'Deve ser encontrada depois.',
        description: 'Descricao completa.',
        owner: {
          name: 'Maria Silva',
          initials: 'MS',
          email: 'maria@example.com',
        },
        projectSlug: 'billing-api',
      })
      .expect(201);

    const detail = await request(app.getHttpServer())
      .get('/api/v1/initiatives/iniciativa-buscavel')
      .expect(200);

    expect(detail.body).toEqual(
      expect.objectContaining({
        slug: 'iniciativa-buscavel',
        relatedProject: expect.objectContaining({ slug: 'billing-api' }),
      }),
    );
  });
});
