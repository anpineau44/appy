"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toTimeInputValue } from "@/lib/time";
import type { ActionState } from "./actions";

type BookingWithRelations = {
  id: string;
  name: string;
  resourceId: string;
  startDate: Date;
  startTime: Date;
  endDate: Date;
  endTime: Date;
  notes: string | null;
  organizations: { organizationId: string }[];
  participants: { personId: string; isResponsible: boolean }[];
};

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function BookingForm({
  action,
  booking,
  resources,
  organizations,
  persons,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  booking?: BookingWithRelations;
  resources: { id: string; name: string }[];
  organizations: { id: string; name: string }[];
  persons: { id: string; firstName: string; lastName: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [selectedOrgs, setSelectedOrgs] = useState<Set<string>>(
    new Set(booking?.organizations.map((o) => o.organizationId) ?? []),
  );
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set(booking?.participants.map((p) => p.personId) ?? []),
  );
  const [responsibleId, setResponsibleId] = useState<string>(
    booking?.participants.find((p) => p.isResponsible)?.personId ?? "",
  );
  // Controlled so a validation error (the form action "succeeding" from React's
  // point of view, even though it reports a business error) doesn't wipe what
  // the user already typed — React resets uncontrolled fields after every
  // <form action> submission, regardless of the action's own result.
  const [name, setName] = useState(booking?.name ?? "");
  const [startDate, setStartDate] = useState(
    booking ? toDateInputValue(booking.startDate) : "",
  );
  const [startTime, setStartTime] = useState(
    booking ? toTimeInputValue(booking.startTime) : "",
  );
  const [endDate, setEndDate] = useState(booking ? toDateInputValue(booking.endDate) : "");
  const [endTime, setEndTime] = useState(booking ? toTimeInputValue(booking.endTime) : "");
  const [notes, setNotes] = useState(booking?.notes ?? "");

  const resourceItems = resources.map((r) => ({ value: r.id, label: r.name }));

  function toggleOrg(id: string) {
    setSelectedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleParticipant(id: string) {
    setSelectedParticipants((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        if (responsibleId === id) setResponsibleId("");
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="resourceId">Resource *</Label>
        <Select name="resourceId" defaultValue={booking?.resourceId} items={resourceItems}>
          <SelectTrigger id="resourceId" className="w-full">
            <SelectValue placeholder="Select a resource" />
          </SelectTrigger>
          <SelectContent>
            {resources.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start date *</Label>
          <Input
            id="startDate"
            name="startDate"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="startTime">Start time *</Label>
          <Input
            id="startTime"
            name="startTime"
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="endDate">End date *</Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endTime">End time *</Label>
          <Input
            id="endTime"
            name="endTime"
            type="time"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Organizations *</legend>
        <div className="space-y-2 rounded-md border p-3">
          {organizations.map((org) => (
            <label key={org.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="organizationIds"
                value={org.id}
                checked={selectedOrgs.has(org.id)}
                onCheckedChange={() => toggleOrg(org.id)}
              />
              {org.name}
            </label>
          ))}
          {organizations.length === 0 && (
            <p className="text-sm text-muted-foreground">No organizations available.</p>
          )}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Participants *</legend>
        <div className="space-y-2 rounded-md border p-3">
          {persons.map((p) => (
            <div key={p.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="participantIds"
                value={p.id}
                checked={selectedParticipants.has(p.id)}
                onCheckedChange={() => toggleParticipant(p.id)}
              />
              <span className="flex-1">
                {p.firstName} {p.lastName}
              </span>
              <label className="flex items-center gap-1 text-muted-foreground">
                <input
                  type="radio"
                  name="responsibleId"
                  value={p.id}
                  checked={responsibleId === p.id}
                  disabled={!selectedParticipants.has(p.id)}
                  onChange={() => setResponsibleId(p.id)}
                />
                Responsible
              </label>
            </div>
          ))}
          {persons.length === 0 && (
            <p className="text-sm text-muted-foreground">No persons available.</p>
          )}
        </div>
      </fieldset>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : booking ? "Save changes" : "Create booking"}
      </Button>
    </form>
  );
}
