import { prisma } from "@/lib/prisma";
import { ConsultingForm } from "../consulting-form";
import { createConsulting } from "../actions";

export default async function NewConsultingPage() {
  const [organizations, persons] = await Promise.all([
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New consulting</h1>
      <ConsultingForm action={createConsulting} organizations={organizations} persons={persons} />
    </div>
  );
}
