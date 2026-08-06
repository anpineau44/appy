"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Organization } from "@prisma/client";
import type { ActionState } from "./actions";

function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export function OrganizationForm({
  action,
  organization,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  organization?: Organization;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" name="name" required defaultValue={organization?.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="officialName">Official name</Label>
          <Input
            id="officialName"
            name="officialName"
            defaultValue={organization?.officialName ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="officialNameAbbr">Official name (abbreviated)</Label>
          <Input
            id="officialNameAbbr"
            name="officialNameAbbr"
            defaultValue={organization?.officialNameAbbr ?? ""}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="englishName">English name</Label>
          <Input
            id="englishName"
            name="englishName"
            defaultValue={organization?.englishName ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="creationDate">Creation date</Label>
          <Input
            id="creationDate"
            name="creationDate"
            type="date"
            defaultValue={toDateInputValue(organization?.creationDate)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="registrationNumber">Registration number</Label>
          <Input
            id="registrationNumber"
            name="registrationNumber"
            defaultValue={organization?.registrationNumber ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxId">Tax ID</Label>
          <Input id="taxId" name="taxId" defaultValue={organization?.taxId ?? ""} />
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex items-center gap-2">
          <Checkbox
            id="isPublicBenefit"
            name="isPublicBenefit"
            defaultChecked={organization?.isPublicBenefit}
          />
          <Label htmlFor="isPublicBenefit" className="font-normal">
            Public benefit status
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="isNonProfit"
            name="isNonProfit"
            defaultChecked={organization?.isNonProfit}
          />
          <Label htmlFor="isNonProfit" className="font-normal">
            Non-profit status
          </Label>
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : organization ? "Save changes" : "Create organization"}
      </Button>
    </form>
  );
}
