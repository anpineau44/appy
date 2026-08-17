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

export default async function TrainingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const trainings = await prisma.training.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { name: "asc" },
    include: { _count: { select: { sessions: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Trainings</h1>
        <div className="flex items-center gap-2">
          <Link href="/trainings/types" className={buttonVariants({ variant: "outline" })}>
            Manage session types
          </Link>
          <Link href="/trainings/new" className={buttonVariants()}>
            New training
          </Link>
        </div>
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
            <TableHead>Theme</TableHead>
            <TableHead>Sessions</TableHead>
            <TableHead>Total price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trainings.map((training) => (
            <TableRow key={training.id}>
              <TableCell>
                <Link
                  href={`/trainings/${training.id}`}
                  className="font-medium hover:underline"
                >
                  {training.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {training.theme ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {training._count.sessions}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {training.totalPrice != null ? `${training.totalPrice}` : "—"}
              </TableCell>
            </TableRow>
          ))}
          {trainings.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No trainings found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
