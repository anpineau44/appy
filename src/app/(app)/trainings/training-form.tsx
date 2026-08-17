"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Training } from "@prisma/client";
import type { ActionState } from "./actions";

export function TrainingForm({
  action,
  training,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  training?: Training;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [name, setName] = useState(training?.name ?? "");
  const [theme, setTheme] = useState(training?.theme ?? "");
  const [description, setDescription] = useState(training?.description ?? "");
  const [totalPrice, setTotalPrice] = useState(
    training?.totalPrice != null ? String(training.totalPrice) : "",
  );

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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="theme">Theme</Label>
          <Input
            id="theme"
            name="theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="totalPrice">Total price</Label>
          <Input
            id="totalPrice"
            name="totalPrice"
            type="number"
            min={0}
            step="0.01"
            value={totalPrice}
            onChange={(e) => setTotalPrice(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : training ? "Save changes" : "Create training"}
      </Button>
    </form>
  );
}
