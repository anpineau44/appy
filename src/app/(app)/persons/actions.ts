"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { personSchema } from "@/lib/validation";

export type ActionState = { error: string | null };

export async function createPerson(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = personSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const person = await prisma.person.create({ data: parsed.data });

  revalidatePath("/persons");
  redirect(`/persons/${person.id}`);
}

export async function updatePerson(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = personSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.person.update({ where: { id }, data: parsed.data });

  revalidatePath("/persons");
  revalidatePath(`/persons/${id}`);
  redirect(`/persons/${id}`);
}
