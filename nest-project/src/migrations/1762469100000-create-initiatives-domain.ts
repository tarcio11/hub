import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitiativesDomain1762469100000
  implements MigrationInterface
{
  name = 'CreateInitiativesDomain1762469100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');

    await queryRunner.query(`
      CREATE TYPE "initiative_health_status_enum" AS ENUM (
        'on-track',
        'at-risk',
        'off-track',
        'no-update'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "initiative_task_status_enum" AS ENUM (
        'planned',
        'in-progress',
        'completed',
        'blocked'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "initiatives" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "slug" VARCHAR(100) NOT NULL,
        "name" VARCHAR(160) NOT NULL,
        "summary" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "health" "initiative_health_status_enum" NOT NULL DEFAULT 'no-update',
        "owner_name" VARCHAR(120) NOT NULL,
        "owner_initials" VARCHAR(12) NOT NULL,
        "owner_email" VARCHAR(255) NOT NULL,
        "target_date" VARCHAR(40) NULL,
        "blockers" INTEGER NOT NULL DEFAULT 0,
        "markdown_content" TEXT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_initiatives_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_initiatives_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_initiatives_slug" ON "initiatives" ("slug")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_initiatives_project_id" ON "initiatives" ("project_id")',
    );

    await queryRunner.query(`
      CREATE TABLE "initiative_contributors" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "initiative_id" UUID NOT NULL,
        "name" VARCHAR(120) NOT NULL,
        "initials" VARCHAR(12) NOT NULL,
        "email" VARCHAR(255) NOT NULL,
        "position" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_initiative_contributors_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_initiative_contributors_initiative_id" FOREIGN KEY ("initiative_id")
          REFERENCES "initiatives"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_initiative_contributors_initiative_id_email"
      ON "initiative_contributors" ("initiative_id", "email")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_contributors_initiative_id_position"
      ON "initiative_contributors" ("initiative_id", "position")
    `);

    await queryRunner.query(`
      CREATE TABLE "initiative_tasks" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "initiative_id" UUID NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "summary" TEXT NOT NULL,
        "status" "initiative_task_status_enum" NOT NULL DEFAULT 'planned',
        "assignee_name" VARCHAR(120) NOT NULL,
        "assignee_initials" VARCHAR(12) NOT NULL,
        "assignee_email" VARCHAR(255) NOT NULL,
        "due_date" VARCHAR(40) NULL,
        "blockers" TEXT[] NOT NULL DEFAULT '{}'::text[],
        "position" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_initiative_tasks_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_initiative_tasks_initiative_id" FOREIGN KEY ("initiative_id")
          REFERENCES "initiatives"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_tasks_initiative_id_position"
      ON "initiative_tasks" ("initiative_id", "position")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_tasks_initiative_id_status"
      ON "initiative_tasks" ("initiative_id", "status")
    `);

    await queryRunner.query(`
      CREATE TABLE "initiative_task_contributors" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "task_id" UUID NOT NULL,
        "name" VARCHAR(120) NOT NULL,
        "initials" VARCHAR(12) NOT NULL,
        "email" VARCHAR(255) NOT NULL,
        "position" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_initiative_task_contributors_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_initiative_task_contributors_task_id" FOREIGN KEY ("task_id")
          REFERENCES "initiative_tasks"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_initiative_task_contributors_task_id_email"
      ON "initiative_task_contributors" ("task_id", "email")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_task_contributors_task_id_position"
      ON "initiative_task_contributors" ("task_id", "position")
    `);

    await queryRunner.query(`
      CREATE TABLE "initiative_documentation_references" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "initiative_id" UUID NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "source" "project_integration_source_enum" NOT NULL,
        "url" VARCHAR(500) NOT NULL,
        "updated_at_label" VARCHAR(120) NOT NULL,
        "author" VARCHAR(120) NULL,
        "position" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_initiative_documentation_references_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_initiative_documentation_references_initiative_id" FOREIGN KEY ("initiative_id")
          REFERENCES "initiatives"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_documentation_references_initiative_id_source"
      ON "initiative_documentation_references" ("initiative_id", "source")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_initiative_documentation_references_initiative_id_position"
      ON "initiative_documentation_references" ("initiative_id", "position")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'DROP INDEX "IDX_initiative_documentation_references_initiative_id_position"',
    );
    await queryRunner.query(
      'DROP INDEX "IDX_initiative_documentation_references_initiative_id_source"',
    );
    await queryRunner.query('DROP TABLE "initiative_documentation_references"');
    await queryRunner.query(
      'DROP INDEX "IDX_initiative_task_contributors_task_id_position"',
    );
    await queryRunner.query(
      'DROP INDEX "UQ_initiative_task_contributors_task_id_email"',
    );
    await queryRunner.query('DROP TABLE "initiative_task_contributors"');
    await queryRunner.query('DROP INDEX "IDX_initiative_tasks_initiative_id_status"');
    await queryRunner.query('DROP INDEX "IDX_initiative_tasks_initiative_id_position"');
    await queryRunner.query('DROP TABLE "initiative_tasks"');
    await queryRunner.query(
      'DROP INDEX "IDX_initiative_contributors_initiative_id_position"',
    );
    await queryRunner.query(
      'DROP INDEX "UQ_initiative_contributors_initiative_id_email"',
    );
    await queryRunner.query('DROP TABLE "initiative_contributors"');
    await queryRunner.query('DROP INDEX "IDX_initiatives_project_id"');
    await queryRunner.query('DROP INDEX "UQ_initiatives_slug"');
    await queryRunner.query('DROP TABLE "initiatives"');

    await queryRunner.query('DROP TYPE "initiative_task_status_enum"');
    await queryRunner.query('DROP TYPE "initiative_health_status_enum"');
  }
}
