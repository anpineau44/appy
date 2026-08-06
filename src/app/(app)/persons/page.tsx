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

export default async function PersonsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const persons = await prisma.person.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { lastName: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Persons</h1>
        <Link href="/persons/new" className={buttonVariants()}>
          New person
        </Link>
      </div>

      <form className="max-w-sm">
        <Input
          type="search"
          name="q"
          placeholder="Search by name or email..."
          defaultValue={q ?? ""}
        />
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {persons.map((person) => (
            <TableRow key={person.id}>
              <TableCell>
                <Link
                  href={`/persons/${person.id}`}
                  className="font-medium hover:underline"
                >
                  {person.firstName} {person.lastName}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {person.email ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {person.phone ?? "—"}
              </TableCell>
            </TableRow>
          ))}
          {persons.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No persons found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
