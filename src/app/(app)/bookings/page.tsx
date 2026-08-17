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
import { formatDuration, toTimeInputValue } from "@/lib/time";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(date);
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { startDate: "desc" },
    include: {
      resource: true,
      organizations: { include: { organization: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bookings</h1>
        <Link href="/bookings/new" className={buttonVariants()}>
          New booking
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
            <TableHead>Resource</TableHead>
            <TableHead>Start</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Organizations</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking) => (
            <TableRow key={booking.id}>
              <TableCell>
                <Link
                  href={`/bookings/${booking.id}`}
                  className="font-medium hover:underline"
                >
                  {booking.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {booking.resource.name}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(booking.startDate)} {toTimeInputValue(booking.startTime)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {booking.durationMinutes != null
                  ? formatDuration(booking.durationMinutes)
                  : "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {booking.organizations.map((o) => o.organization.name).join(", ")}
              </TableCell>
            </TableRow>
          ))}
          {bookings.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No bookings found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
