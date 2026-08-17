import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ResourceForm } from "../../resource-form";
import { updateResource } from "../../actions";

export default async function EditResourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource) notFound();

  const activeTypes = await prisma.resourceType.findMany({
    where: { isActive: true },
    orderBy: { label: "asc" },
  });

  const types = activeTypes.some((t) => t.code === resource.type)
    ? activeTypes
    : [
        ...activeTypes,
        await prisma.resourceType.findUniqueOrThrow({ where: { code: resource.type } }),
      ].sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit resource</h1>
      <ResourceForm
        action={updateResource.bind(null, id)}
        resource={resource}
        types={types}
      />
    </div>
  );
}
