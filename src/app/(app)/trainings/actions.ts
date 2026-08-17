"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  trainingSchema,
  trainingSessionTypeLabelSchema,
  trainingSessionSchema,
  trainingParticipationSchema,
  trainingParticipationUpdateSchema,
} from "@/lib/validation";
import { slugify } from "@/lib/slug";

export type ActionState = { error: string | null };

export async function createTraining(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSchema.safeParse({
    name: formData.get("name"),
    theme: formData.get("theme"),
    description: formData.get("description"),
    totalPrice: formData.get("totalPrice"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const training = await prisma.training.create({ data: parsed.data });

  revalidatePath("/trainings");
  redirect(`/trainings/${training.id}`);
}

export async function updateTraining(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSchema.safeParse({
    name: formData.get("name"),
    theme: formData.get("theme"),
    description: formData.get("description"),
    totalPrice: formData.get("totalPrice"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.training.update({ where: { id }, data: parsed.data });

  revalidatePath("/trainings");
  revalidatePath(`/trainings/${id}`);
  redirect(`/trainings/${id}`);
}

export async function createTrainingSessionType(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSessionTypeLabelSchema.safeParse({ label: formData.get("label") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const code = slugify(parsed.data.label);
  if (!code) {
    return { error: "This label doesn't produce a usable code. Try adding letters or numbers." };
  }

  try {
    await prisma.trainingSessionType.create({ data: { code, label: parsed.data.label } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "A type with an equivalent label already exists." };
    }
    throw e;
  }

  revalidatePath("/trainings/types");
  return { error: null };
}

export async function updateTrainingSessionTypeLabel(
  code: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSessionTypeLabelSchema.safeParse({ label: formData.get("label") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.trainingSessionType.update({
    where: { code },
    data: { label: parsed.data.label },
  });

  revalidatePath("/trainings/types");
  return { error: null };
}

export async function setTrainingSessionTypeActive(code: string, isActive: boolean) {
  await prisma.trainingSessionType.update({ where: { code }, data: { isActive } });
  revalidatePath("/trainings/types");
}

export async function createTrainingSession(
  trainingId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSessionSchema.safeParse({
    resourceId: formData.get("resourceId"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    status: formData.get("status"),
    type: formData.get("type"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  const session = await prisma.trainingSession.create({
    data: {
      trainingId,
      resourceId: d.resourceId ?? null,
      startDate: new Date(d.startAt),
      endDate: new Date(d.endAt),
      status: d.status,
      type: d.type,
    },
  });

  revalidatePath(`/trainings/${trainingId}`);
  redirect(`/trainings/${trainingId}/sessions/${session.id}`);
}

export async function updateTrainingSession(
  trainingId: string,
  sessionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingSessionSchema.safeParse({
    resourceId: formData.get("resourceId"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    status: formData.get("status"),
    type: formData.get("type"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  await prisma.trainingSession.update({
    where: { id: sessionId },
    data: {
      resourceId: d.resourceId ?? null,
      startDate: new Date(d.startAt),
      endDate: new Date(d.endAt),
      status: d.status,
      type: d.type,
    },
  });

  revalidatePath(`/trainings/${trainingId}`);
  revalidatePath(`/trainings/${trainingId}/sessions/${sessionId}`);
  redirect(`/trainings/${trainingId}/sessions/${sessionId}`);
}

export async function addParticipation(
  trainingId: string,
  sessionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingParticipationSchema.safeParse({
    personId: formData.get("personId"),
    organizationId: formData.get("organizationId"),
    role: formData.get("role"),
    status: formData.get("status"),
    registrationDate: formData.get("registrationDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  try {
    await prisma.trainingParticipation.create({
      data: {
        trainingSessionId: sessionId,
        personId: d.personId,
        organizationId: d.organizationId,
        role: d.role,
        status: d.status,
        registrationDate: new Date(d.registrationDate),
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "This person already has this role in this session." };
    }
    throw e;
  }

  revalidatePath(`/trainings/${trainingId}/sessions/${sessionId}`);
  return { error: null };
}

export async function updateParticipation(
  id: string,
  trainingId: string,
  sessionId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = trainingParticipationUpdateSchema.safeParse({
    organizationId: formData.get("organizationId"),
    role: formData.get("role"),
    status: formData.get("status"),
    registrationDate: formData.get("registrationDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  try {
    await prisma.trainingParticipation.update({
      where: { id },
      data: {
        organizationId: d.organizationId,
        role: d.role,
        status: d.status,
        registrationDate: new Date(d.registrationDate),
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "This person already has this role in this session." };
    }
    throw e;
  }

  revalidatePath(`/trainings/${trainingId}/sessions/${sessionId}`);
  return { error: null };
}
