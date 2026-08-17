import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDuration } from "@/lib/time";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
    date,
  );
}

export default async function ConsultingPage() {
  const consultings = await prisma.consulting.findMany({
    orderBy: { startDate: "desc" },
    include: { organizations: { include: { organization: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Consulting</h1>
        <Link href="/consulting/new" className={buttonVariants()}>
          New consulting
        </Link>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Start</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Organizations</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {consultings.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                <Link href={`/consulting/${c.id}`} className="font-medium hover:underline">
                  {formatDateTime(c.startDate)}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDuration(c.durationMinutes)}
              </TableCell>
              <TableCell className="text-muted-foreground">{c.category ?? "—"}</TableCell>
              <TableCell className="text-muted-foreground">
                {c.organizations.map((o) => o.organization.name).join(", ")}
              </TableCell>
            </TableRow>
          ))}
          {consultings.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No consulting sessions found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
