import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AddParticipationDialog, EditParticipationDialog } from "./participation-actions";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
    date,
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

const ROLE_LABELS: Record<string, string> = {
  trainer: "Trainer",
  co_trainer: "Co-trainer",
  facilitator: "Facilitator",
  participant: "Participant",
};

export default async function TrainingSessionDetailPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { id, sessionId } = await params;

  const session = await prisma.trainingSession.findUnique({
    where: { id: sessionId },
    include: {
      training: true,
      resource: true,
      sessionType: true,
      participations: {
        orderBy: { registrationDate: "desc" },
        include: { person: true, organization: true },
      },
    },
  });

  if (!session || session.trainingId !== id) notFound();

  const [persons, organizations] = await Promise.all([
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href={`/trainings/${session.trainingId}`} className="hover:underline">
              ← {session.training.name}
            </Link>
          </p>
          <h1 className="text-2xl font-semibold">{session.sessionType.label}</h1>
        </div>
        <Link
          href={`/trainings/${session.trainingId}/sessions/${session.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field label="Start" value={formatDateTime(session.startDate)} />
        <Field label="End" value={formatDateTime(session.endDate)} />
        <Field label="Hours" value={session.hours != null ? `${session.hours}h` : null} />
        <Field label="Resource" value={session.resource?.name} />
        <div>
          <div className="text-muted-foreground">Status</div>
          <Badge variant={session.status === "completed" ? "default" : "outline"}>
            {session.status}
          </Badge>
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Participants</h2>
          <AddParticipationDialog
            trainingId={session.trainingId}
            sessionId={session.id}
            persons={persons}
            organizations={organizations}
          />
        </div>

        <div className="space-y-3">
          {session.participations.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border p-3 text-sm"
            >
              <div>
                <Link href={`/persons/${p.personId}`} className="font-medium hover:underline">
                  {p.person.firstName} {p.person.lastName}
                </Link>
                <div className="mt-1 flex items-center gap-2 text-muted-foreground">
                  <span>{p.organization.name}</span>
                  <Badge variant="outline">{ROLE_LABELS[p.role] ?? p.role}</Badge>
                  <Badge variant={p.status === "attended" ? "default" : "outline"}>
                    {p.status}
                  </Badge>
                  <span>Registered {formatDate(p.registrationDate)}</span>
                </div>
              </div>
              <EditParticipationDialog
                id={p.id}
                trainingId={session.trainingId}
                sessionId={session.id}
                personName={`${p.person.firstName} ${p.person.lastName}`}
                organizations={organizations}
                organizationId={p.organizationId}
                role={p.role}
                status={p.status}
                registrationDate={p.registrationDate}
              />
            </div>
          ))}
          {session.participations.length === 0 && (
            <p className="text-sm text-muted-foreground">No participants yet.</p>
          )}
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
