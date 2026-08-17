import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
    date,
  );
}

export default async function TrainingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const training = await prisma.training.findUnique({
    where: { id },
    include: {
      sessions: {
        orderBy: { startDate: "desc" },
        include: { resource: true, sessionType: true, _count: { select: { participations: true } } },
      },
    },
  });

  if (!training) notFound();

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{training.name}</h1>
          {training.theme && <p className="text-muted-foreground">{training.theme}</p>}
        </div>
        <Link
          href={`/trainings/${training.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field
          label="Total price"
          value={training.totalPrice != null ? String(training.totalPrice) : null}
        />
        <Field label="Description" value={training.description} />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Sessions</h2>
          <Link
            href={`/trainings/${training.id}/sessions/new`}
            className={buttonVariants({ variant: "outline" })}
          >
            Add session
          </Link>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Participants</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {training.sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell>
                  <Link
                    href={`/trainings/${training.id}/sessions/${session.id}`}
                    className="font-medium hover:underline"
                  >
                    {session.sessionType.label}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(session.startDate)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {session.hours != null ? `${session.hours}h` : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {session.resource?.name ?? "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={session.status === "completed" ? "default" : "outline"}>
                    {session.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {session._count.participations}
                </TableCell>
              </TableRow>
            ))}
            {training.sessions.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No sessions yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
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
