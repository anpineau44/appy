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
import { toDateTimeLocalValue } from "@/lib/time";
import type { ActionState } from "./actions";

type ConsultingWithRelations = {
  id: string;
  startDate: Date;
  endDate: Date;
  durationMinutes: number;
  category: string | null;
  details: string | null;
  organizations: { organizationId: string }[];
  participants: { personId: string }[];
  organizers: {
    personId: string;
    representsAppy: boolean;
    representsOrganizationId: string | null;
  }[];
};

export function ConsultingForm({
  action,
  consulting,
  organizations,
  persons,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  consulting?: ConsultingWithRelations;
  organizations: { id: string; name: string }[];
  persons: { id: string; firstName: string; lastName: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [startAt, setStartAt] = useState(
    consulting ? toDateTimeLocalValue(consulting.startDate) : "",
  );
  const [endAt, setEndAt] = useState(
    consulting ? toDateTimeLocalValue(consulting.endDate) : "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    consulting ? String(consulting.durationMinutes) : "",
  );
  const [category, setCategory] = useState(consulting?.category ?? "");
  const [details, setDetails] = useState(consulting?.details ?? "");

  const [selectedOrgs, setSelectedOrgs] = useState<Set<string>>(
    new Set(consulting?.organizations.map((o) => o.organizationId) ?? []),
  );
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set(consulting?.participants.map((p) => p.personId) ?? []),
  );
  const [selectedOrganizers, setSelectedOrganizers] = useState<Set<string>>(
    new Set(consulting?.organizers.map((o) => o.personId) ?? []),
  );
  const initialRepresents: Record<string, string> = {};
  for (const o of consulting?.organizers ?? []) {
    initialRepresents[o.personId] = o.representsAppy
      ? "appy"
      : (o.representsOrganizationId ?? "appy");
  }
  const [represents, setRepresents] = useState<Record<string, string>>(initialRepresents);

  const representsItems = [
    { value: "appy", label: "Appy" },
    ...organizations.map((o) => ({ value: o.id, label: o.name })),
  ];

  function toggleSet(
    set: Set<string>,
    setSet: (s: Set<string>) => void,
    id: string,
  ) {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSet(next);
  }

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startAt">Start *</Label>
          <Input
            id="startAt"
            name="startAt"
            type="datetime-local"
            required
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endAt">End *</Label>
          <Input
            id="endAt"
            name="endAt"
            type="datetime-local"
            required
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="durationMinutes">Duration (minutes) *</Label>
          <Input
            id="durationMinutes"
            name="durationMinutes"
            type="number"
            min={1}
            step={1}
            required
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="details">Details</Label>
        <Textarea
          id="details"
          name="details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Beneficiary organizations *</legend>
        <div className="space-y-2 rounded-md border p-3">
          {organizations.map((org) => (
            <label key={org.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="organizationIds"
                value={org.id}
                checked={selectedOrgs.has(org.id)}
                onCheckedChange={() => toggleSet(selectedOrgs, setSelectedOrgs, org.id)}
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
        <legend className="text-sm font-medium">Organizing persons *</legend>
        <p className="text-xs text-muted-foreground">
          Each organizer represents either Appy or one specific organization for this session.
        </p>
        <div className="space-y-2 rounded-md border p-3">
          {persons.map((p) => (
            <div key={p.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="organizerIds"
                value={p.id}
                checked={selectedOrganizers.has(p.id)}
                onCheckedChange={() => toggleSet(selectedOrganizers, setSelectedOrganizers, p.id)}
              />
              <span className="flex-1">
                {p.firstName} {p.lastName}
              </span>
              <Select
                name={`represents_${p.id}`}
                value={represents[p.id] ?? "appy"}
                onValueChange={(value) =>
                  setRepresents((prev) => ({ ...prev, [p.id]: String(value) }))
                }
                items={representsItems}
              >
                <SelectTrigger className="w-48" disabled={!selectedOrganizers.has(p.id)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="appy">Appy</SelectItem>
                  {organizations.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          {persons.length === 0 && (
            <p className="text-sm text-muted-foreground">No persons available.</p>
          )}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Participants *</legend>
        <div className="space-y-2 rounded-md border p-3">
          {persons.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="participantIds"
                value={p.id}
                checked={selectedParticipants.has(p.id)}
                onCheckedChange={() =>
                  toggleSet(selectedParticipants, setSelectedParticipants, p.id)
                }
              />
              {p.firstName} {p.lastName}
            </label>
          ))}
          {persons.length === 0 && (
            <p className="text-sm text-muted-foreground">No persons available.</p>
          )}
        </div>
      </fieldset>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : consulting ? "Save changes" : "Create consulting"}
      </Button>
    </form>
  );
}
