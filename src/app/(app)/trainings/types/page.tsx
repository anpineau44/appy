import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateSessionTypeDialog, EditLabelDialog, ToggleActiveButton } from "./type-actions";

export default async function TrainingSessionTypesPage() {
  const types = await prisma.trainingSessionType.findMany({ orderBy: { label: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Training session types</h1>
          <p className="text-sm text-muted-foreground">
            <Link href="/trainings" className="hover:underline">
              ← Back to trainings
            </Link>
          </p>
        </div>
        <CreateSessionTypeDialog />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Label</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {types.map((t) => (
            <TableRow key={t.code}>
              <TableCell className="font-medium">{t.label}</TableCell>
              <TableCell className="text-muted-foreground">{t.code}</TableCell>
              <TableCell>
                <Badge variant={t.isActive ? "default" : "outline"}>
                  {t.isActive ? "active" : "inactive"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <EditLabelDialog code={t.code} label={t.label} />
                  <ToggleActiveButton code={t.code} isActive={t.isActive} />
                </div>
              </TableCell>
            </TableRow>
          ))}
          {types.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No session types yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
