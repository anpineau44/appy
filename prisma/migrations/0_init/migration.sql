-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."appy_membership_status" AS ENUM ('active', 'dormant', 'left');

-- CreateEnum
CREATE TYPE "public"."person_org_status" AS ENUM ('active', 'leave', 'maternity_leave', 'ended');

-- CreateEnum
CREATE TYPE "public"."training_participation_role" AS ENUM ('trainer', 'co_trainer', 'facilitator', 'participant');

-- CreateEnum
CREATE TYPE "public"."training_participation_status" AS ENUM ('registered', 'attended', 'absent', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."training_session_status" AS ENUM ('planned', 'completed');

-- CreateTable
CREATE TABLE "public"."annual_impact" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "total_revenue" DECIMAL(14,2),
    "private_donations" DECIMAL(14,2),
    "corporate_donations" DECIMAL(14,2),
    "earned_revenue" DECIMAL(14,2),
    "grants" DECIMAL(14,2),
    "employees" INTEGER,
    "monthly_working_hours" DECIMAL(10,2),
    "volunteers" INTEGER,
    "monthly_volunteer_hours" DECIMAL(10,2),
    "direct_beneficiaries" INTEGER,
    "indirect_beneficiaries" INTEGER,
    "appy_contribution" BOOLEAN NOT NULL,

    CONSTRAINT "annual_impact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."booking" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "resource_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "start_time" TIME(6) NOT NULL,
    "end_date" DATE NOT NULL,
    "end_time" TIME(6) NOT NULL,
    "notes" TEXT,
    "duration_minutes" INTEGER GENERATED ALWAYS AS (((EXTRACT(epoch FROM ((end_date + end_time) - (start_date + start_time))) / (60)::numeric))::integer) STORED,

    CONSTRAINT "booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."booking_organization" (
    "booking_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,

    CONSTRAINT "booking_organization_pkey" PRIMARY KEY ("booking_id","organization_id")
);

-- CreateTable
CREATE TABLE "public"."booking_participant" (
    "booking_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "is_responsible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "booking_participant_pkey" PRIMARY KEY ("booking_id","person_id")
);

-- CreateTable
CREATE TABLE "public"."consulting" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "start_date" TIMESTAMPTZ(6) NOT NULL,
    "end_date" TIMESTAMPTZ(6) NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "category" TEXT,
    "details" TEXT,

    CONSTRAINT "consulting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."consulting_organization" (
    "consulting_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,

    CONSTRAINT "consulting_organization_pkey" PRIMARY KEY ("consulting_id","organization_id")
);

-- CreateTable
CREATE TABLE "public"."consulting_organizer" (
    "consulting_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "represents_appy" BOOLEAN NOT NULL DEFAULT false,
    "represents_organization_id" UUID,

    CONSTRAINT "consulting_organizer_pkey" PRIMARY KEY ("consulting_id","person_id")
);

-- CreateTable
CREATE TABLE "public"."consulting_participant" (
    "consulting_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,

    CONSTRAINT "consulting_participant_pkey" PRIMARY KEY ("consulting_id","person_id")
);

-- CreateTable
CREATE TABLE "public"."org_role_type" (
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "org_role_type_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "public"."organization" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "official_name" TEXT,
    "official_name_abbr" TEXT,
    "english_name" TEXT,
    "creation_date" DATE,
    "is_public_benefit" BOOLEAN NOT NULL DEFAULT false,
    "is_non_profit" BOOLEAN NOT NULL DEFAULT false,
    "registration_number" TEXT,
    "tax_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."organization_membership" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "status" "public"."person_org_status" NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,

    CONSTRAINT "organization_membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."organization_membership_status" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_id" UUID NOT NULL,
    "status" "public"."appy_membership_status" NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,

    CONSTRAINT "organization_membership_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."organization_role" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organization_membership_id" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,

    CONSTRAINT "organization_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."person" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."resource" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "capacity_max" INTEGER NOT NULL,

    CONSTRAINT "resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."resource_type" (
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "resource_type_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "public"."training" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "theme" TEXT,
    "description" TEXT,
    "total_price" DECIMAL(12,2),

    CONSTRAINT "training_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."training_participation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "training_session_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "registration_date" DATE NOT NULL DEFAULT CURRENT_DATE,
    "status" "public"."training_participation_status" NOT NULL DEFAULT 'registered',
    "role" "public"."training_participation_role" NOT NULL,

    CONSTRAINT "training_participation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."training_session" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "training_id" UUID NOT NULL,
    "resource_id" UUID,
    "start_date" TIMESTAMPTZ(6) NOT NULL,
    "end_date" TIMESTAMPTZ(6) NOT NULL,
    "status" "public"."training_session_status" NOT NULL DEFAULT 'planned',
    "type" TEXT NOT NULL,
    "hours" DECIMAL(6,2) GENERATED ALWAYS AS (EXTRACT(epoch FROM (end_date - start_date)) / 3600.0) STORED,

    CONSTRAINT "training_session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."training_session_type" (
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "training_session_type_pkey" PRIMARY KEY ("code")
);

-- CreateIndex
CREATE INDEX "ix_annual_impact_org" ON "public"."annual_impact"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "ix_booking_resource" ON "public"."booking"("resource_id" ASC);

-- CreateIndex
CREATE INDEX "ix_org_membership_org" ON "public"."organization_membership"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "ix_org_membership_person" ON "public"."organization_membership"("person_id" ASC);

-- CreateIndex
CREATE INDEX "ix_org_role_membership" ON "public"."organization_role"("organization_membership_id" ASC);

-- CreateIndex
CREATE INDEX "ix_training_participation_org" ON "public"."training_participation"("organization_id" ASC);

-- CreateIndex
CREATE INDEX "ix_training_participation_person" ON "public"."training_participation"("person_id" ASC);

-- CreateIndex
CREATE INDEX "ix_training_participation_session" ON "public"."training_participation"("training_session_id" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "training_participation_training_session_id_person_id_role_key" ON "public"."training_participation"("training_session_id" ASC, "person_id" ASC, "role" ASC);

-- CreateIndex
CREATE INDEX "ix_training_session_resource" ON "public"."training_session"("resource_id" ASC);

-- CreateIndex
CREATE INDEX "ix_training_session_training" ON "public"."training_session"("training_id" ASC);

-- AddForeignKey
ALTER TABLE "public"."annual_impact" ADD CONSTRAINT "annual_impact_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."booking" ADD CONSTRAINT "booking_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "public"."resource"("id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."booking_organization" ADD CONSTRAINT "booking_organization_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "public"."booking"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."booking_organization" ADD CONSTRAINT "booking_organization_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."booking_participant" ADD CONSTRAINT "booking_participant_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "public"."booking"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."booking_participant" ADD CONSTRAINT "booking_participant_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_organization" ADD CONSTRAINT "consulting_organization_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "public"."consulting"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_organization" ADD CONSTRAINT "consulting_organization_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_organizer" ADD CONSTRAINT "consulting_organizer_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "public"."consulting"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_organizer" ADD CONSTRAINT "consulting_organizer_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_organizer" ADD CONSTRAINT "consulting_organizer_represents_organization_id_fkey" FOREIGN KEY ("represents_organization_id") REFERENCES "public"."organization"("id") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_participant" ADD CONSTRAINT "consulting_participant_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "public"."consulting"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."consulting_participant" ADD CONSTRAINT "consulting_participant_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."organization_membership" ADD CONSTRAINT "organization_membership_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."organization_membership" ADD CONSTRAINT "organization_membership_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."organization_membership_status" ADD CONSTRAINT "organization_membership_status_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."organization_role" ADD CONSTRAINT "organization_role_organization_membership_id_fkey" FOREIGN KEY ("organization_membership_id") REFERENCES "public"."organization_membership"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."organization_role" ADD CONSTRAINT "organization_role_role_fkey" FOREIGN KEY ("role") REFERENCES "public"."org_role_type"("code") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."resource" ADD CONSTRAINT "resource_type_fkey" FOREIGN KEY ("type") REFERENCES "public"."resource_type"("code") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_participation" ADD CONSTRAINT "training_participation_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_participation" ADD CONSTRAINT "training_participation_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "public"."person"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_participation" ADD CONSTRAINT "training_participation_training_session_id_fkey" FOREIGN KEY ("training_session_id") REFERENCES "public"."training_session"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_session" ADD CONSTRAINT "training_session_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "public"."resource"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_session" ADD CONSTRAINT "training_session_training_id_fkey" FOREIGN KEY ("training_id") REFERENCES "public"."training"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."training_session" ADD CONSTRAINT "training_session_type_fkey" FOREIGN KEY ("type") REFERENCES "public"."training_session_type"("code") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- CheckConstraints (not representable in the Prisma schema language —
-- see appy-schema.sql, which remains the source of truth for these)
ALTER TABLE "public"."organization_membership_status" ADD CONSTRAINT "organization_membership_status_check" CHECK ("end_date" IS NULL OR "end_date" >= "start_date");
ALTER TABLE "public"."organization_membership" ADD CONSTRAINT "organization_membership_check" CHECK ("end_date" IS NULL OR "end_date" >= "start_date");
ALTER TABLE "public"."organization_role" ADD CONSTRAINT "organization_role_check" CHECK ("end_date" IS NULL OR "end_date" >= "start_date");
ALTER TABLE "public"."training_session" ADD CONSTRAINT "training_session_check" CHECK ("end_date" > "start_date");
ALTER TABLE "public"."annual_impact" ADD CONSTRAINT "annual_impact_check" CHECK ("end_date" > "start_date");
ALTER TABLE "public"."booking" ADD CONSTRAINT "booking_check" CHECK (("end_date" + "end_time") > ("start_date" + "start_time"));
ALTER TABLE "public"."consulting" ADD CONSTRAINT "consulting_check" CHECK ("end_date" >= "start_date");
ALTER TABLE "public"."consulting_organizer" ADD CONSTRAINT "consulting_organizer_check" CHECK (
    ("represents_appy" = TRUE AND "represents_organization_id" IS NULL)
    OR
    ("represents_appy" = FALSE AND "represents_organization_id" IS NOT NULL)
);
ALTER TABLE "public"."resource" ADD CONSTRAINT "resource_capacity_max_check" CHECK ("capacity_max" > 0);

-- Partial unique indexes (not representable in the Prisma schema language)
CREATE UNIQUE INDEX "ux_org_membership_status_active" ON "public"."organization_membership_status" ("organization_id") WHERE "end_date" IS NULL;
CREATE UNIQUE INDEX "ux_booking_single_responsible" ON "public"."booking_participant" ("booking_id") WHERE "is_responsible" = TRUE;

-- Seed data for editable reference tables (see appy-schema.sql)
INSERT INTO "public"."org_role_type" ("code", "label") VALUES
    ('leader', 'Leader'),
    ('director', 'Directeur'),
    ('communications_manager', 'Responsable communication'),
    ('treasurer', 'Trésorier');

INSERT INTO "public"."resource_type" ("code", "label") VALUES
    ('workspace', 'Workspace'),
    ('meeting_room', 'Meeting room'),
    ('training_room', 'Training room'),
    ('desk', 'Table de travail individuelle');

INSERT INTO "public"."training_session_type" ("code", "label") VALUES
    ('training', 'Formation'),
    ('workshop', 'Atelier'),
    ('workshop_series', 'Série d''ateliers'),
    ('workshop_session', 'Session d''atelier'),
    ('management_meeting', 'Réunion de gestion');

