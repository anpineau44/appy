-- DropForeignKey
ALTER TABLE "annual_impact" DROP CONSTRAINT "annual_impact_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "booking" DROP CONSTRAINT "booking_resource_id_fkey";

-- DropForeignKey
ALTER TABLE "booking_organization" DROP CONSTRAINT "booking_organization_booking_id_fkey";

-- DropForeignKey
ALTER TABLE "booking_organization" DROP CONSTRAINT "booking_organization_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "booking_participant" DROP CONSTRAINT "booking_participant_booking_id_fkey";

-- DropForeignKey
ALTER TABLE "booking_participant" DROP CONSTRAINT "booking_participant_person_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_organization" DROP CONSTRAINT "consulting_organization_consulting_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_organization" DROP CONSTRAINT "consulting_organization_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_organizer" DROP CONSTRAINT "consulting_organizer_consulting_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_organizer" DROP CONSTRAINT "consulting_organizer_person_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_organizer" DROP CONSTRAINT "consulting_organizer_represents_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_participant" DROP CONSTRAINT "consulting_participant_consulting_id_fkey";

-- DropForeignKey
ALTER TABLE "consulting_participant" DROP CONSTRAINT "consulting_participant_person_id_fkey";

-- DropForeignKey
ALTER TABLE "organization_membership" DROP CONSTRAINT "organization_membership_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "organization_membership" DROP CONSTRAINT "organization_membership_person_id_fkey";

-- DropForeignKey
ALTER TABLE "organization_membership_status" DROP CONSTRAINT "organization_membership_status_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "organization_role" DROP CONSTRAINT "organization_role_organization_membership_id_fkey";

-- DropForeignKey
ALTER TABLE "organization_role" DROP CONSTRAINT "organization_role_role_fkey";

-- DropForeignKey
ALTER TABLE "resource" DROP CONSTRAINT "resource_type_fkey";

-- DropForeignKey
ALTER TABLE "training_participation" DROP CONSTRAINT "training_participation_organization_id_fkey";

-- DropForeignKey
ALTER TABLE "training_participation" DROP CONSTRAINT "training_participation_person_id_fkey";

-- DropForeignKey
ALTER TABLE "training_participation" DROP CONSTRAINT "training_participation_training_session_id_fkey";

-- DropForeignKey
ALTER TABLE "training_session" DROP CONSTRAINT "training_session_resource_id_fkey";

-- DropForeignKey
ALTER TABLE "training_session" DROP CONSTRAINT "training_session_training_id_fkey";

-- DropForeignKey
ALTER TABLE "training_session" DROP CONSTRAINT "training_session_type_fkey";

-- DropIndex
DROP INDEX "ix_annual_impact_org";

-- DropIndex
DROP INDEX "ix_booking_resource";

-- DropIndex
DROP INDEX "ix_org_membership_org";

-- DropIndex
DROP INDEX "ix_org_membership_person";

-- DropIndex
DROP INDEX "ix_org_role_membership";

-- DropIndex
DROP INDEX "ix_training_participation_org";

-- DropIndex
DROP INDEX "ix_training_participation_person";

-- DropIndex
DROP INDEX "ix_training_participation_session";

-- DropIndex
DROP INDEX "ix_training_session_resource";

-- DropIndex
DROP INDEX "ix_training_session_training";

-- CreateTable
CREATE TABLE "app_user" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "app_user_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "app_user_email_key" ON "app_user"("email");

-- AddForeignKey
ALTER TABLE "organization_membership_status" ADD CONSTRAINT "organization_membership_status_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_membership" ADD CONSTRAINT "organization_membership_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_membership" ADD CONSTRAINT "organization_membership_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_role" ADD CONSTRAINT "organization_role_organization_membership_id_fkey" FOREIGN KEY ("organization_membership_id") REFERENCES "organization_membership"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_role" ADD CONSTRAINT "organization_role_role_fkey" FOREIGN KEY ("role") REFERENCES "org_role_type"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource" ADD CONSTRAINT "resource_type_fkey" FOREIGN KEY ("type") REFERENCES "resource_type"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_session" ADD CONSTRAINT "training_session_training_id_fkey" FOREIGN KEY ("training_id") REFERENCES "training"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_session" ADD CONSTRAINT "training_session_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_session" ADD CONSTRAINT "training_session_type_fkey" FOREIGN KEY ("type") REFERENCES "training_session_type"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_participation" ADD CONSTRAINT "training_participation_training_session_id_fkey" FOREIGN KEY ("training_session_id") REFERENCES "training_session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_participation" ADD CONSTRAINT "training_participation_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_participation" ADD CONSTRAINT "training_participation_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "annual_impact" ADD CONSTRAINT "annual_impact_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_organization" ADD CONSTRAINT "booking_organization_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_organization" ADD CONSTRAINT "booking_organization_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_participant" ADD CONSTRAINT "booking_participant_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_participant" ADD CONSTRAINT "booking_participant_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_organization" ADD CONSTRAINT "consulting_organization_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "consulting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_organization" ADD CONSTRAINT "consulting_organization_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_organizer" ADD CONSTRAINT "consulting_organizer_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "consulting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_organizer" ADD CONSTRAINT "consulting_organizer_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_organizer" ADD CONSTRAINT "consulting_organizer_represents_organization_id_fkey" FOREIGN KEY ("represents_organization_id") REFERENCES "organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_participant" ADD CONSTRAINT "consulting_participant_consulting_id_fkey" FOREIGN KEY ("consulting_id") REFERENCES "consulting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulting_participant" ADD CONSTRAINT "consulting_participant_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
