"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { resourceSchema, resourceTypeLabelSchema } from "@/lib/validation";
import { slugify } from "@/lib/slug";

export type ActionState = { error: string | null };

export async function createResource(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resourceSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    capacityMax: formData.get("capacityMax"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const resource = await prisma.resource.create({ data: parsed.data });

  revalidatePath("/resources");
  redirect(`/resources/${resource.id}/edit`);
}

export async function updateResource(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resourceSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    capacityMax: formData.get("capacityMax"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.resource.update({ where: { id }, data: parsed.data });

  revalidatePath("/resources");
  revalidatePath(`/resources/${id}/edit`);
  redirect("/resources");
}

export async function createResourceType(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resourceTypeLabelSchema.safeParse({ label: formData.get("label") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const code = slugify(parsed.data.label);
  if (!code) {
    return { error: "This label doesn't produce a usable code. Try adding letters or numbers." };
  }

  try {
    await prisma.resourceType.create({ data: { code, label: parsed.data.label } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "A type with an equivalent label already exists." };
    }
    throw e;
  }

  revalidatePath("/resources/types");
  return { error: null };
}

export async function updateResourceTypeLabel(
  code: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resourceTypeLabelSchema.safeParse({ label: formData.get("label") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.resourceType.update({ where: { code }, data: { label: parsed.data.label } });

  revalidatePath("/resources/types");
  return { error: null };
}

export async function setResourceTypeActive(code: string, isActive: boolean) {
  await prisma.resourceType.update({ where: { code }, data: { isActive } });
  revalidatePath("/resources/types");
}
