"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { consultingSchema } from "@/lib/validation";

export type ActionState = { error: string | null };

type Organizer = { personId: string; representsAppy: boolean; representsOrganizationId: string | null };

function extract(formData: FormData) {
  return consultingSchema.safeParse({
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    durationMinutes: formData.get("durationMinutes"),
    category: formData.get("category"),
    details: formData.get("details"),
    organizationIds: formData.getAll("organizationIds"),
    participantIds: formData.getAll("participantIds"),
    organizerIds: formData.getAll("organizerIds"),
  });
}

function extractOrganizers(formData: FormData, organizerIds: string[]): Organizer[] {
  return organizerIds.map((personId) => {
    const represents = formData.get(`represents_${personId}`);
    const representsAppy = represents === "appy";
    return {
      personId,
      representsAppy,
      representsOrganizationId: representsAppy ? null : String(represents ?? ""),
    };
  });
}

export async function createConsulting(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extract(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;
  const organizers = extractOrganizers(formData, d.organizerIds);

  const consulting = await prisma.$transaction(async (tx) => {
    const created = await tx.consulting.create({
      data: {
        startDate: new Date(d.startAt),
        endDate: new Date(d.endAt),
        durationMinutes: d.durationMinutes,
        category: d.category ?? null,
        details: d.details ?? null,
      },
    });
    await tx.consultingOrganization.createMany({
      data: d.organizationIds.map((organizationId) => ({
        consultingId: created.id,
        organizationId,
      })),
    });
    await tx.consultingParticipant.createMany({
      data: d.participantIds.map((personId) => ({ consultingId: created.id, personId })),
    });
    await tx.consultingOrganizer.createMany({
      data: organizers.map((o) => ({
        consultingId: created.id,
        personId: o.personId,
        representsAppy: o.representsAppy,
        representsOrganizationId: o.representsOrganizationId,
      })),
    });
    return created;
  });

  revalidatePath("/consulting");
  redirect(`/consulting/${consulting.id}`);
}

export async function updateConsulting(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extract(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;
  const organizers = extractOrganizers(formData, d.organizerIds);

  await prisma.$transaction(async (tx) => {
    await tx.consulting.update({
      where: { id },
      data: {
        startDate: new Date(d.startAt),
        endDate: new Date(d.endAt),
        durationMinutes: d.durationMinutes,
        category: d.category ?? null,
        details: d.details ?? null,
      },
    });
    await tx.consultingOrganization.deleteMany({ where: { consultingId: id } });
    await tx.consultingOrganization.createMany({
      data: d.organizationIds.map((organizationId) => ({ consultingId: id, organizationId })),
    });
    await tx.consultingParticipant.deleteMany({ where: { consultingId: id } });
    await tx.consultingParticipant.createMany({
      data: d.participantIds.map((personId) => ({ consultingId: id, personId })),
    });
    await tx.consultingOrganizer.deleteMany({ where: { consultingId: id } });
    await tx.consultingOrganizer.createMany({
      data: organizers.map((o) => ({
        consultingId: id,
        personId: o.personId,
        representsAppy: o.representsAppy,
        representsOrganizationId: o.representsOrganizationId,
      })),
    });
  });

  revalidatePath("/consulting");
  revalidatePath(`/consulting/${id}`);
  redirect(`/consulting/${id}`);
}
