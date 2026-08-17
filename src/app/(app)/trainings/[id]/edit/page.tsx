import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TrainingForm } from "../../training-form";
import { updateTraining } from "../../actions";

export default async function EditTrainingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const training = await prisma.training.findUnique({ where: { id } });
  if (!training) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit training</h1>
      <TrainingForm action={updateTraining.bind(null, id)} training={training} />
    </div>
  );
}
