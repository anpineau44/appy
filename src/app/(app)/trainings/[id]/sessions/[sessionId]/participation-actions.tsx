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
import { addParticipation, updateParticipation } from "../../../actions";

const today = () => new Date().toISOString().slice(0, 10);

const ROLE_ITEMS = [
  { value: "trainer", label: "Trainer" },
  { value: "co_trainer", label: "Co-trainer" },
  { value: "facilitator", label: "Facilitator" },
  { value: "participant", label: "Participant" },
];

const STATUS_ITEMS = [
  { value: "registered", label: "Registered" },
  { value: "attended", label: "Attended" },
  { value: "absent", label: "Absent" },
  { value: "cancelled", label: "Cancelled" },
];

function RoleSelect() {
  return (
    <div className="space-y-2">
      <Label htmlFor="role">Role</Label>
      <Select name="role" defaultValue="participant" items={ROLE_ITEMS}>
        <SelectTrigger id="role" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ROLE_ITEMS.map((r) => (
            <SelectItem key={r.value} value={r.value}>
              {r.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function StatusSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="status">Status</Label>
      <Select name="status" defaultValue={defaultValue} items={STATUS_ITEMS}>
        <SelectTrigger id="status" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_ITEMS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function AddParticipationDialog({
  trainingId,
  sessionId,
  persons,
  organizations,
}: {
  trainingId: string;
  sessionId: string;
  persons: { id: string; firstName: string; lastName: string }[];
  organizations: { id: string; name: string }[];
}) {
  const [registrationDate, setRegistrationDate] = useState(today());
  const personItems = persons.map((p) => ({
    value: p.id,
    label: `${p.firstName} ${p.lastName}`,
  }));
  const orgItems = organizations.map((o) => ({ value: o.id, label: o.name }));

  return (
    <ActionDialog
      triggerLabel="Add participant"
      triggerVariant="outline"
      title="Add a participant"
      action={addParticipation.bind(null, trainingId, sessionId)}
      submitLabel="Add"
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
        <Label htmlFor="organizationId">Organization</Label>
        <Select name="organizationId" items={orgItems}>
          <SelectTrigger id="organizationId" className="w-full">
            <SelectValue placeholder="Select an organization" />
          </SelectTrigger>
          <SelectContent>
            {organizations.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <RoleSelect />
      <StatusSelect defaultValue="registered" />
      <div className="space-y-2">
        <Label htmlFor="registrationDate">Registration date</Label>
        <Input
          id="registrationDate"
          name="registrationDate"
          type="date"
          required
          value={registrationDate}
          onChange={(e) => setRegistrationDate(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}

export function EditParticipationDialog({
  id,
  trainingId,
  sessionId,
  personName,
  organizations,
  organizationId,
  role,
  status,
  registrationDate: initialRegistrationDate,
}: {
  id: string;
  trainingId: string;
  sessionId: string;
  personName: string;
  organizations: { id: string; name: string }[];
  organizationId: string;
  role: string;
  status: string;
  registrationDate: Date;
}) {
  const [registrationDate, setRegistrationDate] = useState(
    initialRegistrationDate.toISOString().slice(0, 10),
  );
  const orgItems = organizations.map((o) => ({ value: o.id, label: o.name }));
  const roleItems = ROLE_ITEMS;

  return (
    <ActionDialog
      triggerLabel="Edit"
      triggerVariant="ghost"
      triggerSize="sm"
      title={`Edit participation — ${personName}`}
      action={updateParticipation.bind(null, id, trainingId, sessionId)}
      submitLabel="Save"
    >
      <div className="space-y-2">
        <Label htmlFor="organizationId">Organization</Label>
        <Select name="organizationId" defaultValue={organizationId} items={orgItems}>
          <SelectTrigger id="organizationId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {organizations.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" defaultValue={role} items={roleItems}>
          <SelectTrigger id="role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_ITEMS.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <StatusSelect defaultValue={status} />
      <div className="space-y-2">
        <Label htmlFor="registrationDate">Registration date</Label>
        <Input
          id="registrationDate"
          name="registrationDate"
          type="date"
          required
          value={registrationDate}
          onChange={(e) => setRegistrationDate(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}
