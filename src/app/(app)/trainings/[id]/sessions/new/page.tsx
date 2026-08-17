import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SessionForm } from "../../session-form";
import { createTrainingSession } from "../../../actions";

export default async function NewTrainingSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const training = await prisma.training.findUnique({ where: { id } });
  if (!training) notFound();

  const [resources, sessionTypes] = await Promise.all([
    prisma.resource.findMany({ orderBy: { name: "asc" } }),
    prisma.trainingSessionType.findMany({ where: { isActive: true }, orderBy: { label: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New session — {training.name}</h1>
      <SessionForm
        action={createTrainingSession.bind(null, id)}
        resources={resources}
        sessionTypes={sessionTypes}
      />
    </div>
  );
}
