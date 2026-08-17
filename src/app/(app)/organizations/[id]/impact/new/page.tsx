import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ImpactForm } from "../../impact-form";
import { createAnnualImpact } from "../../../actions";

export default async function NewAnnualImpactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organization = await prisma.organization.findUnique({ where: { id } });
  if (!organization) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New annual impact report — {organization.name}</h1>
      <ImpactForm action={createAnnualImpact.bind(null, id)} />
    </div>
  );
}
