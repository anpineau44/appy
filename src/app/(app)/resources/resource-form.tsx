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
import type { Resource } from "@prisma/client";
import type { ActionState } from "./actions";

export function ResourceForm({
  action,
  resource,
  types,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  resource?: Resource;
  types: { code: string; label: string; isActive: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const typeItems = types.map((t) => ({
    value: t.code,
    label: t.isActive ? t.label : `${t.label} (inactive)`,
  }));
  // Controlled so a validation error doesn't wipe what the user typed — React
  // resets uncontrolled fields after every <form action> submission, even
  // when the action reports a business error rather than throwing.
  const [name, setName] = useState(resource?.name ?? "");
  const [capacityMax, setCapacityMax] = useState(
    resource ? String(resource.capacityMax) : "",
  );

  return (
    <form action={formAction} className="max-w-xl space-y-6">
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type *</Label>
          <Select name="type" defaultValue={resource?.type} items={typeItems}>
            <SelectTrigger id="type" className="w-full">
              <SelectValue placeholder="Select a type" />
            </SelectTrigger>
            <SelectContent>
              {types.map((t) => (
                <SelectItem key={t.code} value={t.code}>
                  {t.label}
                  {!t.isActive ? " (inactive)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="capacityMax">Max capacity *</Label>
          <Input
            id="capacityMax"
            name="capacityMax"
            type="number"
            min={1}
            step={1}
            required
            value={capacityMax}
            onChange={(e) => setCapacityMax(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : resource ? "Save changes" : "Create resource"}
      </Button>
    </form>
  );
}
