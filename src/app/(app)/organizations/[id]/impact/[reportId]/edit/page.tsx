import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ImpactForm } from "../../../impact-form";
import { updateAnnualImpact } from "../../../../actions";

export default async function EditAnnualImpactPage({
  params,
}: {
  params: Promise<{ id: string; reportId: string }>;
}) {
  const { id, reportId } = await params;

  const report = await prisma.annualImpact.findUnique({ where: { id: reportId } });
  if (!report || report.organizationId !== id) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit annual impact report</h1>
      <ImpactForm action={updateAnnualImpact.bind(null, reportId, id)} report={report} />
    </div>
  );
}
