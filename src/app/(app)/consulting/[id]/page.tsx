import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDuration } from "@/lib/time";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
    date,
  );
}

export default async function ConsultingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const consulting = await prisma.consulting.findUnique({
    where: { id },
    include: {
      organizations: { include: { organization: true } },
      participants: { include: { person: true } },
      organizers: { include: { person: true, representsOrganization: true } },
    },
  });

  if (!consulting) notFound();

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{formatDateTime(consulting.startDate)}</h1>
          {consulting.category && (
            <p className="text-muted-foreground">{consulting.category}</p>
          )}
        </div>
        <Link
          href={`/consulting/${consulting.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field label="Start" value={formatDateTime(consulting.startDate)} />
        <Field label="End" value={formatDateTime(consulting.endDate)} />
        <Field label="Duration" value={formatDuration(consulting.durationMinutes)} />
        <Field label="Details" value={consulting.details} />
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Beneficiary organizations</h2>
        <div className="flex flex-wrap gap-2">
          {consulting.organizations.map((o) => (
            <Link key={o.organizationId} href={`/organizations/${o.organizationId}`}>
              <Badge variant="outline" className="hover:bg-muted">
                {o.organization.name}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Organizing persons</h2>
        <div className="space-y-2">
          {consulting.organizers.map((o) => (
            <div key={o.personId} className="flex items-center gap-2 text-sm">
              <Link href={`/persons/${o.personId}`} className="hover:underline">
                {o.person.firstName} {o.person.lastName}
              </Link>
              <Badge variant="outline">
                {o.representsAppy ? "Represents Appy" : `Represents ${o.representsOrganization?.name}`}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Participants</h2>
        <div className="space-y-2">
          {consulting.participants.map((p) => (
            <div key={p.personId} className="text-sm">
              <Link href={`/persons/${p.personId}`} className="hover:underline">
                {p.person.firstName} {p.person.lastName}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div>{value || "—"}</div>
    </div>
  );
}
