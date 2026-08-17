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
import { StatusBadge } from "../page";
import {
  AddMembershipStatusDialog,
  CloseMembershipStatusDialog,
} from "./status-actions";
import { AddMembershipDialog, CloseMembershipDialog } from "./membership-actions";
import { AddRoleDialog, CloseRoleDialog } from "./role-actions";

function formatDate(date: Date | null) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const organization = await prisma.organization.findUnique({
    where: { id },
    include: {
      membershipStatuses: { orderBy: { startDate: "desc" } },
      memberships: {
        orderBy: { startDate: "desc" },
        include: {
          person: true,
          roles: {
            orderBy: { startDate: "desc" },
            include: { roleType: true },
          },
        },
      },
      annualImpacts: { orderBy: { startDate: "desc" } },
    },
  });

  if (!organization) notFound();

  const [persons, roleTypes] = await Promise.all([
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
    prisma.orgRoleType.findMany({ where: { isActive: true }, orderBy: { label: "asc" } }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{organization.name}</h1>
          {organization.officialName && (
            <p className="text-muted-foreground">{organization.officialName}</p>
          )}
        </div>
        <Link
          href={`/organizations/${organization.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          Edit
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
        <Field label="English name" value={organization.englishName} />
        <Field label="Abbreviation" value={organization.officialNameAbbr} />
        <Field
          label="Creation date"
          value={organization.creationDate ? formatDate(organization.creationDate) : null}
        />
        <Field label="Registration number" value={organization.registrationNumber} />
        <Field label="Tax ID" value={organization.taxId} />
        <Field
          label="Legal status"
          value={[
            organization.isPublicBenefit ? "Public benefit" : null,
            organization.isNonProfit ? "Non-profit" : null,
          ]
            .filter(Boolean)
            .join(", ") || null}
        />
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Appy membership status history</h2>
          <AddMembershipStatusDialog organizationId={organization.id} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Start date</TableHead>
              <TableHead>End date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {organization.membershipStatuses.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <StatusBadge status={s.status} />
                </TableCell>
                <TableCell>{formatDate(s.startDate)}</TableCell>
                <TableCell>{formatDate(s.endDate)}</TableCell>
                <TableCell className="text-right">
                  {!s.endDate && (
                    <CloseMembershipStatusDialog
                      id={s.id}
                      organizationId={organization.id}
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}
            {organization.membershipStatuses.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No membership status recorded yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">People attached to this organization</h2>
          <AddMembershipDialog organizationId={organization.id} persons={persons} />
        </div>

        <div className="space-y-6">
          {organization.memberships.map((m) => (
            <div key={m.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/persons/${m.person.id}`}
                    className="font-medium hover:underline"
                  >
                    {m.person.firstName} {m.person.lastName}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{m.status}</Badge>
                    <span>
                      {formatDate(m.startDate)} → {formatDate(m.endDate)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <AddRoleDialog
                    membershipId={m.id}
                    organizationId={organization.id}
                    roleTypes={roleTypes}
                  />
                  {!m.endDate && (
                    <CloseMembershipDialog id={m.id} organizationId={organization.id} />
                  )}
                </div>
              </div>

              {m.roles.length > 0 && (
                <div className="mt-3 space-y-2 border-t pt-3">
                  {m.roles.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{r.roleType.label}</span>
                        <span className="text-muted-foreground">
                          {formatDate(r.startDate)} → {formatDate(r.endDate)}
                        </span>
                      </div>
                      {!r.endDate && (
                        <CloseRoleDialog id={r.id} organizationId={organization.id} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {organization.memberships.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No one is attached to this organization yet.
            </p>
          )}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Annual impact reports</h2>
          <Link
            href={`/organizations/${organization.id}/impact/new`}
            className={buttonVariants({ variant: "outline" })}
          >
            Add report
          </Link>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead>Total revenue</TableHead>
              <TableHead>Direct beneficiaries</TableHead>
              <TableHead>Appy contribution</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {organization.annualImpacts.map((report) => (
              <TableRow key={report.id}>
                <TableCell>
                  {formatDate(report.startDate)} → {formatDate(report.endDate)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {report.totalRevenue != null ? String(report.totalRevenue) : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {report.directBeneficiaries ?? "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={report.appyContribution ? "default" : "outline"}>
                    {report.appyContribution ? "Yes" : "No"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/organizations/${organization.id}/impact/${report.id}/edit`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
            {organization.annualImpacts.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No annual impact reports yet.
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
