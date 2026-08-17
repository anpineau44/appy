import { prisma } from "@/lib/prisma";
import { ResourceForm } from "../resource-form";
import { createResource } from "../actions";

export default async function NewResourcePage() {
  const types = await prisma.resourceType.findMany({
    where: { isActive: true },
    orderBy: { label: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New resource</h1>
      <ResourceForm action={createResource} types={types} />
    </div>
  );
}
