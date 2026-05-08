import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProjectsDomain1762289020000
  implements MigrationInterface
{
  name = 'CreateProjectsDomain1762289020000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');

    await queryRunner.query(`
      CREATE TYPE "project_health_status_enum" AS ENUM (
        'on-track',
        'at-risk',
        'off-track',
        'no-update'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_priority_enum" AS ENUM (
        'no-priority',
        'low',
        'medium',
        'high',
        'urgent'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_status_enum" AS ENUM (
        'backlog',
        'planned',
        'in-progress',
        'completed',
        'cancelled'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_integration_source_enum" AS ENUM (
        'google-drive',
        'github',
        'kanbanize',
        'local'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_activity_kind_enum" AS ENUM (
        'update',
        'system',
        'milestone'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_document_kind_enum" AS ENUM (
        'reference',
        'markdown',
        'upload'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "project_milestone_status_enum" AS ENUM (
        'planned',
        'in-progress',
        'completed',
        'blocked'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "projects" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "slug" VARCHAR(100) NOT NULL,
        "name" VARCHAR(160) NOT NULL,
        "summary" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "health" "project_health_status_enum" NOT NULL DEFAULT 'no-update',
        "priority" "project_priority_enum" NOT NULL DEFAULT 'no-priority',
        "status" "project_status_enum" NOT NULL DEFAULT 'backlog',
        "progress" INTEGER NOT NULL DEFAULT 0,
        "lead_name" VARCHAR(120) NOT NULL,
        "lead_initials" VARCHAR(12) NOT NULL,
        "lead_email" VARCHAR(255) NOT NULL,
        "target_date" DATE NULL,
        "issues_count" INTEGER NOT NULL DEFAULT 0,
        "integrations" VARCHAR(32)[] NOT NULL DEFAULT '{}'::varchar[],
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_projects_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(
      'CREATE UNIQUE INDEX "UQ_projects_slug" ON "projects" ("slug")',
    );
    await queryRunner.query(
      'CREATE INDEX "IDX_projects_status" ON "projects" ("status")',
    );

    await queryRunner.query(`
      CREATE TABLE "project_activity_entries" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "kind" "project_activity_kind_enum" NOT NULL DEFAULT 'update',
        "body" TEXT NOT NULL,
        "health_snapshot" "project_health_status_enum" NULL,
        "author_name" VARCHAR(120) NOT NULL,
        "author_email" VARCHAR(255) NOT NULL,
        "occurred_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_activity_entries_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_activity_entries_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_activity_entries_project_id_occurred_at"
      ON "project_activity_entries" ("project_id", "occurred_at")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_activity_comments" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "activity_entry_id" UUID NULL,
        "body" TEXT NOT NULL,
        "author_name" VARCHAR(120) NOT NULL,
        "author_email" VARCHAR(255) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_activity_comments_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_activity_comments_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_project_activity_comments_activity_entry_id" FOREIGN KEY ("activity_entry_id")
          REFERENCES "project_activity_entries"("id") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_activity_comments_project_id_created_at"
      ON "project_activity_comments" ("project_id", "created_at")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_activity_reactions" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "activity_entry_id" UUID NOT NULL,
        "emoji" VARCHAR(32) NOT NULL,
        "author_name" VARCHAR(120) NOT NULL,
        "author_email" VARCHAR(255) NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_activity_reactions_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_activity_reactions_activity_entry_id" FOREIGN KEY ("activity_entry_id")
          REFERENCES "project_activity_entries"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_activity_reactions_entry_id_emoji"
      ON "project_activity_reactions" ("activity_entry_id", "emoji")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_documents" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "kind" "project_document_kind_enum" NOT NULL DEFAULT 'reference',
        "source" "project_integration_source_enum" NOT NULL,
        "url" VARCHAR(500) NULL,
        "content" TEXT NULL,
        "storage_key" VARCHAR(255) NULL,
        "mime_type" VARCHAR(128) NULL,
        "author" VARCHAR(120) NULL,
        "source_updated_at" TIMESTAMPTZ NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_documents_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_documents_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_documents_project_id_source"
      ON "project_documents" ("project_id", "source")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_repositories" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "org" VARCHAR(120) NOT NULL,
        "name" VARCHAR(120) NOT NULL,
        "description" TEXT NOT NULL,
        "stars" INTEGER NOT NULL DEFAULT 0,
        "open_prs" INTEGER NOT NULL DEFAULT 0,
        "default_branch" VARCHAR(64) NOT NULL,
        "url" VARCHAR(500) NOT NULL,
        "last_synced_at" TIMESTAMPTZ NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_repositories_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_repositories_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_project_repositories_project_id_org_name"
      ON "project_repositories" ("project_id", "org", "name")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_architecture_notes" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "summary" TEXT NOT NULL,
        "source" "project_integration_source_enum" NOT NULL,
        "source_updated_at" TIMESTAMPTZ NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_architecture_notes_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_architecture_notes_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_architecture_notes_project_id_updated_at"
      ON "project_architecture_notes" ("project_id", "source_updated_at")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_milestones" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "project_id" UUID NOT NULL,
        "title" VARCHAR(255) NOT NULL,
        "description" TEXT NULL,
        "status" "project_milestone_status_enum" NOT NULL DEFAULT 'planned',
        "due_date" DATE NULL,
        "completed_at" TIMESTAMPTZ NULL,
        "position" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "PK_project_milestones_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_milestones_project_id" FOREIGN KEY ("project_id")
          REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_project_milestones_project_id_status"
      ON "project_milestones" ("project_id", "status")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'DROP INDEX "IDX_project_milestones_project_id_status"',
    );
    await queryRunner.query('DROP TABLE "project_milestones"');
    await queryRunner.query(
      'DROP INDEX "IDX_project_architecture_notes_project_id_updated_at"',
    );
    await queryRunner.query('DROP TABLE "project_architecture_notes"');
    await queryRunner.query(
      'DROP INDEX "UQ_project_repositories_project_id_org_name"',
    );
    await queryRunner.query('DROP TABLE "project_repositories"');
    await queryRunner.query(
      'DROP INDEX "IDX_project_documents_project_id_source"',
    );
    await queryRunner.query('DROP TABLE "project_documents"');
    await queryRunner.query(
      'DROP INDEX "IDX_project_activity_reactions_entry_id_emoji"',
    );
    await queryRunner.query('DROP TABLE "project_activity_reactions"');
    await queryRunner.query(
      'DROP INDEX "IDX_project_activity_comments_project_id_created_at"',
    );
    await queryRunner.query('DROP TABLE "project_activity_comments"');
    await queryRunner.query(
      'DROP INDEX "IDX_project_activity_entries_project_id_occurred_at"',
    );
    await queryRunner.query('DROP TABLE "project_activity_entries"');
    await queryRunner.query('DROP INDEX "IDX_projects_status"');
    await queryRunner.query('DROP INDEX "UQ_projects_slug"');
    await queryRunner.query('DROP TABLE "projects"');

    await queryRunner.query('DROP TYPE "project_milestone_status_enum"');
    await queryRunner.query('DROP TYPE "project_document_kind_enum"');
    await queryRunner.query('DROP TYPE "project_activity_kind_enum"');
    await queryRunner.query('DROP TYPE "project_integration_source_enum"');
    await queryRunner.query('DROP TYPE "project_status_enum"');
    await queryRunner.query('DROP TYPE "project_priority_enum"');
    await queryRunner.query('DROP TYPE "project_health_status_enum"');
  }
}
