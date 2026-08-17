"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  organizationSchema,
  membershipStatusSchema,
  closeDateSchema,
  membershipSchema,
  roleSchema,
  annualImpactSchema,
} from "@/lib/validation";

export type ActionState = { error: string | null };

function toBool(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function toDate(value: string | undefined) {
  return value ? new Date(value) : undefined;
}

export async function createOrganization(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = organizationSchema.safeParse({
    name: formData.get("name"),
    officialName: formData.get("officialName"),
    officialNameAbbr: formData.get("officialNameAbbr"),
    englishName: formData.get("englishName"),
    creationDate: formData.get("creationDate"),
    isPublicBenefit: toBool(formData, "isPublicBenefit"),
    isNonProfit: toBool(formData, "isNonProfit"),
    registrationNumber: formData.get("registrationNumber"),
    taxId: formData.get("taxId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const org = await prisma.organization.create({
    data: {
      ...parsed.data,
      creationDate: toDate(parsed.data.creationDate),
    },
  });

  revalidatePath("/organizations");
  redirect(`/organizations/${org.id}`);
}

export async function updateOrganization(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = organizationSchema.safeParse({
    name: formData.get("name"),
    officialName: formData.get("officialName"),
    officialNameAbbr: formData.get("officialNameAbbr"),
    englishName: formData.get("englishName"),
    creationDate: formData.get("creationDate"),
    isPublicBenefit: toBool(formData, "isPublicBenefit"),
    isNonProfit: toBool(formData, "isNonProfit"),
    registrationNumber: formData.get("registrationNumber"),
    taxId: formData.get("taxId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organization.update({
    where: { id },
    data: {
      ...parsed.data,
      creationDate: toDate(parsed.data.creationDate),
    },
  });

  revalidatePath("/organizations");
  revalidatePath(`/organizations/${id}`);
  redirect(`/organizations/${id}`);
}

export async function addMembershipStatus(
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = membershipStatusSchema.safeParse({
    status: formData.get("status"),
    startDate: formData.get("startDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  try {
    await prisma.organizationMembershipStatus.create({
      data: {
        organizationId,
        status: parsed.data.status,
        startDate: new Date(parsed.data.startDate),
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return {
        error:
          "This organization already has an active membership status. Close it before adding a new one.",
      };
    }
    throw e;
  }

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}

export async function closeMembershipStatus(
  id: string,
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = closeDateSchema.safeParse({ endDate: formData.get("endDate") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organizationMembershipStatus.update({
    where: { id },
    data: { endDate: new Date(parsed.data.endDate) },
  });

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}

export async function addMembership(
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = membershipSchema.safeParse({
    personId: formData.get("personId"),
    status: formData.get("status"),
    startDate: formData.get("startDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organizationMembership.create({
    data: {
      organizationId,
      personId: parsed.data.personId,
      status: parsed.data.status,
      startDate: new Date(parsed.data.startDate),
    },
  });

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}

export async function closeMembership(
  id: string,
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = closeDateSchema.safeParse({ endDate: formData.get("endDate") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organizationMembership.update({
    where: { id },
    data: { endDate: new Date(parsed.data.endDate), status: "ended" },
  });

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}

function extractAnnualImpact(formData: FormData) {
  return annualImpactSchema.safeParse({
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    totalRevenue: formData.get("totalRevenue"),
    privateDonations: formData.get("privateDonations"),
    corporateDonations: formData.get("corporateDonations"),
    earnedRevenue: formData.get("earnedRevenue"),
    grants: formData.get("grants"),
    employees: formData.get("employees"),
    monthlyWorkingHours: formData.get("monthlyWorkingHours"),
    volunteers: formData.get("volunteers"),
    monthlyVolunteerHours: formData.get("monthlyVolunteerHours"),
    directBeneficiaries: formData.get("directBeneficiaries"),
    indirectBeneficiaries: formData.get("indirectBeneficiaries"),
    appyContribution: toBool(formData, "appyContribution"),
  });
}

export async function createAnnualImpact(
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extractAnnualImpact(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  await prisma.annualImpact.create({
    data: {
      organizationId,
      ...d,
      startDate: new Date(d.startDate),
      endDate: new Date(d.endDate),
    },
  });

  revalidatePath(`/organizations/${organizationId}`);
  redirect(`/organizations/${organizationId}`);
}

export async function updateAnnualImpact(
  id: string,
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = extractAnnualImpact(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  const d = parsed.data;

  await prisma.annualImpact.update({
    where: { id },
    data: {
      ...d,
      startDate: new Date(d.startDate),
      endDate: new Date(d.endDate),
    },
  });

  revalidatePath(`/organizations/${organizationId}`);
  redirect(`/organizations/${organizationId}`);
}

export async function addRole(
  membershipId: string,
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = roleSchema.safeParse({
    role: formData.get("role"),
    startDate: formData.get("startDate"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organizationRole.create({
    data: {
      organizationMembershipId: membershipId,
      role: parsed.data.role,
      startDate: new Date(parsed.data.startDate),
    },
  });

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}

export async function closeRole(
  id: string,
  organizationId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = closeDateSchema.safeParse({ endDate: formData.get("endDate") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  await prisma.organizationRole.update({
    where: { id },
    data: { endDate: new Date(parsed.data.endDate) },
  });

  revalidatePath(`/organizations/${organizationId}`);
  return { error: null };
}
