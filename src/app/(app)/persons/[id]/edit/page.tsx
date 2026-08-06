import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PersonForm } from "../../person-form";
import { updatePerson } from "../../actions";

export default async function EditPersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = await prisma.person.findUnique({ where: { id } });
  if (!person) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit person</h1>
      <PersonForm action={updatePerson.bind(null, id)} person={person} />
    </div>
  );
}
