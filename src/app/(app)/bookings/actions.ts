"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validation";
import { parseTimeInput } from "@/lib/time";

export type ActionState = { error: string | null };

function extract(formData: FormData) {
  return bookingSchema.safeParse({
    name: formData.get("name"),
    resourceId: formData.get("resourceId"),
    startDate: formData.get("startDate"),
    startTime: formData.get("startTime"),
    endDate: formData.get("endDate"),
    endTime: formData.get("endTime"),
    notes: formData.get("notes"),
    organizationIds: formData.getAll("organizationIds"),
    participantIds: formData.getAll("participantIds"),
    responsibleId: formData.get("responsibleId"),
  });
}

export async function createBooking(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extract(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  const booking = await prisma.$transaction(async (tx) => {
    const created = await tx.booking.create({
      data: {
        name: d.name,
        resourceId: d.resourceId,
        startDate: new Date(d.startDate),
        startTime: parseTimeInput(d.startTime),
        endDate: new Date(d.endDate),
        endTime: parseTimeInput(d.endTime),
        notes: d.notes ?? null,
      },
    });
    await tx.bookingOrganization.createMany({
      data: d.organizationIds.map((organizationId) => ({
        bookingId: created.id,
        organizationId,
      })),
    });
    await tx.bookingParticipant.createMany({
      data: d.participantIds.map((personId) => ({
        bookingId: created.id,
        personId,
        isResponsible: personId === d.responsibleId,
      })),
    });
    return created;
  });

  revalidatePath("/bookings");
  redirect(`/bookings/${booking.id}`);
}

export async function updateBooking(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extract(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id },
      data: {
        name: d.name,
        resourceId: d.resourceId,
        startDate: new Date(d.startDate),
        startTime: parseTimeInput(d.startTime),
        endDate: new Date(d.endDate),
        endTime: parseTimeInput(d.endTime),
        notes: d.notes ?? null,
      },
    });
    await tx.bookingOrganization.deleteMany({ where: { bookingId: id } });
    await tx.bookingOrganization.createMany({
      data: d.organizationIds.map((organizationId) => ({ bookingId: id, organizationId })),
    });
    await tx.bookingParticipant.deleteMany({ where: { bookingId: id } });
    await tx.bookingParticipant.createMany({
      data: d.participantIds.map((personId) => ({
        bookingId: id,
        personId,
        isResponsible: personId === d.responsibleId,
      })),
    });
  });

  revalidatePath("/bookings");
  revalidatePath(`/bookings/${id}`);
  redirect(`/bookings/${id}`);
}
