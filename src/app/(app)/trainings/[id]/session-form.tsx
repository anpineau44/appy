"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toDateTimeLocalValue } from "@/lib/time";
import type { ActionState } from "../actions";

type SessionWithRelations = {
  id: string;
  resourceId: string | null;
  startDate: Date;
  endDate: Date;
  status: string;
  type: string;
};

const STATUS_ITEMS = [
  { value: "planned", label: "Planned" },
  { value: "completed", label: "Completed" },
];

export function SessionForm({
  action,
  session,
  resources,
  sessionTypes,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  session?: SessionWithRelations;
  resources: { id: string; name: string }[];
  sessionTypes: { code: string; label: string; isActive: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [startAt, setStartAt] = useState(
    session ? toDateTimeLocalValue(session.startDate) : "",
  );
  const [endAt, setEndAt] = useState(session ? toDateTimeLocalValue(session.endDate) : "");

  const resourceItems = [
    { value: "none", label: "No resource" },
    ...resources.map((r) => ({ value: r.id, label: r.name })),
  ];
  const typeItems = sessionTypes.map((t) => ({
    value: t.code,
    label: t.isActive ? t.label : `${t.label} (inactive)`,
  }));

  return (
    <form action={formAction} className="max-w-xl space-y-6">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="type">Type *</Label>
        <Select name="type" defaultValue={session?.type} items={typeItems}>
          <SelectTrigger id="type" className="w-full">
            <SelectValue placeholder="Select a type" />
          </SelectTrigger>
          <SelectContent>
            {sessionTypes.map((t) => (
              <SelectItem key={t.code} value={t.code}>
                {t.label}
                {!t.isActive ? " (inactive)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="resourceId">Resource</Label>
        <Select
          name="resourceId"
          defaultValue={session?.resourceId ?? "none"}
          items={resourceItems}
        >
          <SelectTrigger id="resourceId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No resource</SelectItem>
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

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select name="status" defaultValue={session?.status ?? "planned"} items={STATUS_ITEMS}>
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="planned">Planned</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : session ? "Save changes" : "Create session"}
      </Button>
    </form>
  );
}
