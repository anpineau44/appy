"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ActionDialog } from "@/components/action-dialog";
import { addMembershipStatus, closeMembershipStatus } from "../actions";

const today = () => new Date().toISOString().slice(0, 10);

export function AddMembershipStatusDialog({ organizationId }: { organizationId: string }) {
  return (
    <ActionDialog
      triggerLabel="Add status"
      triggerVariant="outline"
      title="Add Appy membership status"
      action={addMembershipStatus.bind(null, organizationId)}
      submitLabel="Add"
    >
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select name="status" defaultValue="active">
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="dormant">Dormant</SelectItem>
            <SelectItem value="left">Left</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start date</Label>
        <Input id="startDate" name="startDate" type="date" defaultValue={today()} required />
      </div>
    </ActionDialog>
  );
}

export function CloseMembershipStatusDialog({
  id,
  organizationId,
}: {
  id: string;
  organizationId: string;
}) {
  return (
    <ActionDialog
      triggerLabel="Close"
      triggerVariant="ghost"
      triggerSize="sm"
      title="Close this membership status"
      action={closeMembershipStatus.bind(null, id, organizationId)}
      submitLabel="Close"
    >
      <div className="space-y-2">
        <Label htmlFor="endDate">End date</Label>
        <Input id="endDate" name="endDate" type="date" defaultValue={today()} required />
      </div>
    </ActionDialog>
  );
}
