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

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const resources = await prisma.resource.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { name: "asc" },
    include: { resourceType: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Resources</h1>
        <div className="flex items-center gap-2">
          <Link href="/resources/types" className={buttonVariants({ variant: "outline" })}>
            Manage types
          </Link>
          <Link href="/resources/new" className={buttonVariants()}>
            New resource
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
            <TableHead>Type</TableHead>
            <TableHead>Max capacity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resources.map((resource) => (
            <TableRow key={resource.id}>
              <TableCell>
                <Link
                  href={`/resources/${resource.id}/edit`}
                  className="font-medium hover:underline"
                >
                  {resource.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {resource.resourceType.label}
                {!resource.resourceType.isActive ? " (inactive)" : ""}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {resource.capacityMax}
              </TableCell>
            </TableRow>
          ))}
          {resources.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                No resources found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
