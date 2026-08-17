import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SessionForm } from "../../../session-form";
import { updateTrainingSession } from "../../../../actions";

export default async function EditTrainingSessionPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { id, sessionId } = await params;

  const session = await prisma.trainingSession.findUnique({ where: { id: sessionId } });
  if (!session || session.trainingId !== id) notFound();

  const activeTypes = await prisma.trainingSessionType.findMany({
    where: { isActive: true },
    orderBy: { label: "asc" },
  });
  const sessionTypes = activeTypes.some((t) => t.code === session.type)
    ? activeTypes
    : [
        ...activeTypes,
        await prisma.trainingSessionType.findUniqueOrThrow({ where: { code: session.type } }),
      ].sort((a, b) => a.label.localeCompare(b.label));

  const resources = await prisma.resource.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit session</h1>
      <SessionForm
        action={updateTrainingSession.bind(null, id, sessionId)}
        session={session}
        resources={resources}
        sessionTypes={sessionTypes}
      />
    </div>
  );
}
