import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v === "" ? undefined : v));

const optionalDate = z
  .string()
  .optional()
  .transform((v) => (v === "" || v === undefined ? undefined : v));

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  officialName: optionalText,
  officialNameAbbr: optionalText,
  englishName: optionalText,
  creationDate: optionalDate,
  isPublicBenefit: z.boolean().default(false),
  isNonProfit: z.boolean().default(false),
  registrationNumber: optionalText,
  taxId: optionalText,
});

export type OrganizationInput = z.infer<typeof organizationSchema>;

export const personSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === "" ? undefined : v))
    .pipe(z.string().email("Invalid email").optional()),
  phone: optionalText,
});

export type PersonInput = z.infer<typeof personSchema>;

export const membershipStatusSchema = z.object({
  status: z.enum(["active", "dormant", "left"]),
  startDate: z.string().min(1, "Start date is required"),
});

export const closeDateSchema = z.object({
  endDate: z.string().min(1, "End date is required"),
});

export const membershipSchema = z.object({
  personId: z.string().min(1, "Select a person"),
  status: z.enum(["active", "leave", "maternity_leave", "ended"]),
  startDate: z.string().min(1, "Start date is required"),
});

export const roleSchema = z.object({
  role: z.string().min(1, "Select a role"),
  startDate: z.string().min(1, "Start date is required"),
});
