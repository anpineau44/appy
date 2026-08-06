import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function formatDate(date: Date | null) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

export default async function PersonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      memberships: {
        orderBy: { startDate: "desc" },
        include: {
          organization: true,
          roles: { orderBy: { startDate: "desc" }, include: { roleType: true } },
        },
      },
    },
  });

  if (!person) notFound();

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {person.firstName} {person.lastName}
          </h1>
        </div>
        <Link
          href={`/persons/${person.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field label="Email" value={person.email} />
        <Field label="Phone" value={person.phone} />
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Organizations</h2>
        <div className="space-y-4">
          {person.memberships.map((m) => (
            <div key={m.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/organizations/${m.organization.id}`}
                    className="font-medium hover:underline"
                  >
                    {m.organization.name}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{m.status}</Badge>
                    <span>
                      {formatDate(m.startDate)} → {formatDate(m.endDate)}
                    </span>
                  </div>
                </div>
              </div>
              {m.roles.length > 0 && (
                <div className="mt-3 space-y-1 border-t pt-3 text-sm">
                  {m.roles.map((r) => (
                    <div key={r.id} className="flex items-center gap-2">
                      <span>{r.roleType.label}</span>
                      <span className="text-muted-foreground">
                        {formatDate(r.startDate)} → {formatDate(r.endDate)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {person.memberships.length === 0 && (
            <p className="text-sm text-muted-foreground">
              This person is not attached to any organization yet.
            </p>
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
