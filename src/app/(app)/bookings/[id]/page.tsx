import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDuration, toTimeInputValue } from "@/lib/time";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      resource: true,
      organizations: { include: { organization: true } },
      participants: { include: { person: true } },
    },
  });

  if (!booking) notFound();

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{booking.name}</h1>
          <p className="text-muted-foreground">{booking.resource.name}</p>
        </div>
        <Link
          href={`/bookings/${booking.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field
          label="Start"
          value={`${formatDate(booking.startDate)} ${toTimeInputValue(booking.startTime)}`}
        />
        <Field
          label="End"
          value={`${formatDate(booking.endDate)} ${toTimeInputValue(booking.endTime)}`}
        />
        <Field
          label="Duration"
          value={
            booking.durationMinutes != null ? formatDuration(booking.durationMinutes) : null
          }
        />
        <Field label="Notes" value={booking.notes} />
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Organizations</h2>
        <div className="flex flex-wrap gap-2">
          {booking.organizations.map((o) => (
            <Link key={o.organizationId} href={`/organizations/${o.organizationId}`}>
              <Badge variant="outline" className="hover:bg-muted">
                {o.organization.name}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Participants</h2>
        <div className="space-y-2">
          {booking.participants.map((p) => (
            <div key={p.personId} className="flex items-center gap-2 text-sm">
              <Link href={`/persons/${p.personId}`} className="hover:underline">
                {p.person.firstName} {p.person.lastName}
              </Link>
              {p.isResponsible && <Badge>Responsible</Badge>}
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
