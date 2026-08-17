import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ConsultingForm } from "../../consulting-form";
import { updateConsulting } from "../../actions";

export default async function EditConsultingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [consulting, organizations, persons] = await Promise.all([
    prisma.consulting.findUnique({
      where: { id },
      include: { organizations: true, participants: true, organizers: true },
    }),
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
  ]);

  if (!consulting) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit consulting</h1>
      <ConsultingForm
        action={updateConsulting.bind(null, id)}
        consulting={consulting}
        organizations={organizations}
        persons={persons}
      />
    </div>
  );
}
