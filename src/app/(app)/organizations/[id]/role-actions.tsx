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
import { addRole, closeRole } from "../actions";

const today = () => new Date().toISOString().slice(0, 10);

export function AddRoleDialog({
  membershipId,
  organizationId,
  roleTypes,
}: {
  membershipId: string;
  organizationId: string;
  roleTypes: { code: string; label: string }[];
}) {
  const roleItems = roleTypes.map((r) => ({ value: r.code, label: r.label }));
  const [startDate, setStartDate] = useState(today());

  return (
    <ActionDialog
      triggerLabel="Add role"
      triggerVariant="ghost"
      triggerSize="sm"
      title="Add a role"
      action={addRole.bind(null, membershipId, organizationId)}
      submitLabel="Add"
    >
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" items={roleItems}>
          <SelectTrigger id="role" className="w-full">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            {roleTypes.map((r) => (
              <SelectItem key={r.code} value={r.code}>
                {r.label}
              </SelectItem>
            ))}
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

export function CloseRoleDialog({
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
      title="End this role"
      action={closeRole.bind(null, id, organizationId)}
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
