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

export const resourceSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  type: z.string().min(1, "Select a type"),
  capacityMax: z.coerce.number().int().positive("Capacity must be at least 1"),
});

export type ResourceInput = z.infer<typeof resourceSchema>;

export const resourceTypeLabelSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
});

export const bookingSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    resourceId: z.string().min(1, "Select a resource"),
    startDate: z.string().min(1, "Start date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endDate: z.string().min(1, "End date is required"),
    endTime: z.string().min(1, "End time is required"),
    notes: optionalText,
    organizationIds: z.array(z.string()).min(1, "Select at least one organization"),
    participantIds: z.array(z.string()).min(1, "Select at least one participant"),
    responsibleId: z.string().min(1, "Select a responsible person"),
  })
  .refine((data) => data.participantIds.includes(data.responsibleId), {
    message: "The responsible person must be one of the selected participants",
    path: ["responsibleId"],
  })
  .refine(
    (data) => `${data.endDate}T${data.endTime}` > `${data.startDate}T${data.startTime}`,
    { message: "End date/time must be after start date/time", path: ["endTime"] },
  );

export type BookingInput = z.infer<typeof bookingSchema>;

const optionalPrice = z
  .string()
  .optional()
  .transform((v, ctx) => {
    if (v === "" || v === undefined) return undefined;
    const n = Number(v);
    if (Number.isNaN(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Price must be positive" });
      return z.NEVER;
    }
    return n;
  });

export const trainingSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  theme: optionalText,
  description: optionalText,
  totalPrice: optionalPrice,
});

export type TrainingInput = z.infer<typeof trainingSchema>;

export const trainingSessionTypeLabelSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
});

export const trainingSessionSchema = z
  .object({
    resourceId: z
      .string()
      .optional()
      .transform((v) => (v === "" || v === "none" || v === undefined ? undefined : v)),
    startAt: z.string().min(1, "Start date/time is required"),
    endAt: z.string().min(1, "End date/time is required"),
    status: z.enum(["planned", "completed"]),
    type: z.string().min(1, "Select a type"),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: "End date/time must be after start date/time",
    path: ["endAt"],
  });

export type TrainingSessionInput = z.infer<typeof trainingSessionSchema>;

export const trainingParticipationSchema = z.object({
  personId: z.string().min(1, "Select a person"),
  organizationId: z.string().min(1, "Select an organization"),
  role: z.enum(["trainer", "co_trainer", "facilitator", "participant"]),
  status: z.enum(["registered", "attended", "absent", "cancelled"]),
  registrationDate: z.string().min(1, "Registration date is required"),
});

export type TrainingParticipationInput = z.infer<typeof trainingParticipationSchema>;

// Editing a participation never reassigns the person — only their
// organization/role/status/registration date for this session.
export const trainingParticipationUpdateSchema = trainingParticipationSchema.omit({
  personId: true,
});

export const consultingSchema = z
  .object({
    startAt: z.string().min(1, "Start date/time is required"),
    endAt: z.string().min(1, "End date/time is required"),
    durationMinutes: z.coerce.number().int().positive("Duration must be at least 1 minute"),
    category: optionalText,
    details: optionalText,
    organizationIds: z.array(z.string()).min(1, "Select at least one organization"),
    participantIds: z.array(z.string()).min(1, "Select at least one participant"),
    organizerIds: z.array(z.string()).min(1, "Select at least one organizer"),
  })
  .refine((data) => data.endAt >= data.startAt, {
    message: "End date/time must be on or after start date/time",
    path: ["endAt"],
  });

export type ConsultingInput = z.infer<typeof consultingSchema>;

function optionalNumber(message: string) {
  return z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (v === "" || v === undefined) return undefined;
      const n = Number(v);
      if (Number.isNaN(n) || n < 0) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      return n;
    });
}

function optionalInt(message: string) {
  return z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (v === "" || v === undefined) return undefined;
      const n = Number(v);
      if (!Number.isInteger(n) || n < 0) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      return n;
    });
}

export const annualImpactSchema = z
  .object({
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    totalRevenue: optionalNumber("Total revenue must be positive"),
    privateDonations: optionalNumber("Private donations must be positive"),
    corporateDonations: optionalNumber("Corporate donations must be positive"),
    earnedRevenue: optionalNumber("Earned revenue must be positive"),
    grants: optionalNumber("Grants must be positive"),
    employees: optionalInt("Employees must be a positive whole number"),
    monthlyWorkingHours: optionalNumber("Monthly working hours must be positive"),
    volunteers: optionalInt("Volunteers must be a positive whole number"),
    monthlyVolunteerHours: optionalNumber("Monthly volunteer hours must be positive"),
    directBeneficiaries: optionalInt("Direct beneficiaries must be a positive whole number"),
    indirectBeneficiaries: optionalInt("Indirect beneficiaries must be a positive whole number"),
    appyContribution: z.boolean().default(false),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });

export type AnnualImpactInput = z.infer<typeof annualImpactSchema>;
