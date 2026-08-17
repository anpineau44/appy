"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ActionDialog } from "@/components/action-dialog";
import { slugify } from "@/lib/slug";
import { createResourceType, updateResourceTypeLabel, setResourceTypeActive } from "../actions";

export function CreateResourceTypeDialog() {
  const [label, setLabel] = useState("");

  return (
    <ActionDialog
      triggerLabel="New type"
      title="New resource type"
      action={createResourceType}
      submitLabel="Create"
    >
      <div className="space-y-2">
        <Label htmlFor="label">Label</Label>
        <Input
          id="label"
          name="label"
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Code: {slugify(label) || "—"} (generated once, cannot be changed later)
        </p>
      </div>
    </ActionDialog>
  );
}

export function EditLabelDialog({ code, label }: { code: string; label: string }) {
  const [value, setValue] = useState(label);

  return (
    <ActionDialog
      triggerLabel="Edit"
      triggerVariant="ghost"
      triggerSize="sm"
      title={`Edit label — ${code}`}
      action={updateResourceTypeLabel.bind(null, code)}
      submitLabel="Save"
    >
      <div className="space-y-2">
        <Label htmlFor="label">Label</Label>
        <Input
          id="label"
          name="label"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
    </ActionDialog>
  );
}

export function ToggleActiveButton({ code, isActive }: { code: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => setResourceTypeActive(code, !isActive))}
    >
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}
