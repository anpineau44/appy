"use client";

import { useState } from "react";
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
import { addMembership, closeMembership } from "../actions";

const today = () => new Date().toISOString().slice(0, 10);

const MEMBERSHIP_STATUS_ITEMS = [
  { value: "active", label: "Active" },
  { value: "leave", label: "On leave" },
  { value: "maternity_leave", label: "Maternity leave" },
  { value: "ended", label: "Ended" },
];

export function AddMembershipDialog({
  organizationId,
  persons,
}: {
  organizationId: string;
  persons: { id: string; firstName: string; lastName: string }[];
}) {
  const personItems = persons.map((p) => ({
    value: p.id,
    label: `${p.firstName} ${p.lastName}`,
  }));
  const [startDate, setStartDate] = useState(today());

  return (
    <ActionDialog
      triggerLabel="Attach person"
      triggerVariant="outline"
      title="Attach a person to this organization"
      action={addMembership.bind(null, organizationId)}
      submitLabel="Attach"
    >
      <div className="space-y-2">
        <Label htmlFor="personId">Person</Label>
        <Select name="personId" items={personItems}>
          <SelectTrigger id="personId" className="w-full">
            <SelectValue placeholder="Select a person" />
          </SelectTrigger>
          <SelectContent>
            {persons.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.firstName} {p.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select name="status" defaultValue="active" items={MEMBERSHIP_STATUS_ITEMS}>
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="leave">On leave</SelectItem>
            <SelectItem value="maternity_leave">Maternity leave</SelectItem>
            <SelectItem value="ended">Ended</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="startDate">Start date</Label>
        <Input
          id="startDate"
          name="startDate"
          type="date"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}

export function CloseMembershipDialog({
  id,
  organizationId,
}: {
  id: string;
  organizationId: string;
}) {
  const [endDate, setEndDate] = useState(today());

  return (
    <ActionDialog
      triggerLabel="End"
      triggerVariant="ghost"
      triggerSize="sm"
      title="End this membership"
      action={closeMembership.bind(null, id, organizationId)}
      submitLabel="End"
    >
      <div className="space-y-2">
        <Label htmlFor="endDate">End date</Label>
        <Input
          id="endDate"
          name="endDate"
          type="date"
          required
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}
