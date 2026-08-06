import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { OrganizationForm } from "../../organization-form";
import { updateOrganization } from "../../actions";

export default async function EditOrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organization = await prisma.organization.findUnique({ where: { id } });
  if (!organization) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit organization</h1>
      <OrganizationForm
        action={updateOrganization.bind(null, id)}
        organization={organization}
      />
    </div>
  );
}
