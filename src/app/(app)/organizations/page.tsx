import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function OrganizationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const organizations = await prisma.organization.findMany({
    where: q
      ? {
          name: { contains: q, mode: "insensitive" },
        }
      : undefined,
    orderBy: { name: "asc" },
    include: {
      membershipStatuses: {
        where: { endDate: null },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Organizations</h1>
        <Link href="/organizations/new" className={buttonVariants()}>
          New organization
        </Link>
      </div>

      <form className="max-w-sm">
        <Input
          type="search"
          name="q"
          placeholder="Search by name..."
          defaultValue={q ?? ""}
        />
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Official name</TableHead>
            <TableHead>Appy status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {organizations.map((org) => (
            <TableRow key={org.id}>
              <TableCell>
                <Link
                  href={`/organizations/${org.id}`}
                  className="font-medium hover:underline"
                >
                  {org.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {org.officialName ?? "—"}
              </TableCell>
              <TableCell>
                {org.membershipStatuses[0] ? (
                  <StatusBadge status={org.membershipStatuses[0].status} />
                ) : (
                  <span className="text-muted-foreground">No status</span>
                )}
              </TableCell>
            </TableRow>
          ))}
          {organizations.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No organizations found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "active" ? "default" : status === "dormant" ? "secondary" : "outline";
  return <Badge variant={variant}>{status}</Badge>;
}
