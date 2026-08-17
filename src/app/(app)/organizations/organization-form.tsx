"use client";

import { useActionState, useState } from "react";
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
  // Controlled so a validation error doesn't wipe what the user typed — React
  // resets uncontrolled fields after every <form action> submission, even
  // when the action reports a business error rather than throwing.
  const [name, setName] = useState(organization?.name ?? "");
  const [officialName, setOfficialName] = useState(organization?.officialName ?? "");
  const [officialNameAbbr, setOfficialNameAbbr] = useState(
    organization?.officialNameAbbr ?? "",
  );
  const [englishName, setEnglishName] = useState(organization?.englishName ?? "");
  const [creationDate, setCreationDate] = useState(
    toDateInputValue(organization?.creationDate),
  );
  const [registrationNumber, setRegistrationNumber] = useState(
    organization?.registrationNumber ?? "",
  );
  const [taxId, setTaxId] = useState(organization?.taxId ?? "");
  const [isPublicBenefit, setIsPublicBenefit] = useState(
    organization?.isPublicBenefit ?? false,
  );
  const [isNonProfit, setIsNonProfit] = useState(organization?.isNonProfit ?? false);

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
          <Label htmlFor="officialName">Official name</Label>
          <Input
            id="officialName"
            name="officialName"
            value={officialName}
            onChange={(e) => setOfficialName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="officialNameAbbr">Official name (abbreviated)</Label>
          <Input
            id="officialNameAbbr"
            name="officialNameAbbr"
            value={officialNameAbbr}
            onChange={(e) => setOfficialNameAbbr(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="englishName">English name</Label>
          <Input
            id="englishName"
            name="englishName"
            value={englishName}
            onChange={(e) => setEnglishName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="creationDate">Creation date</Label>
          <Input
            id="creationDate"
            name="creationDate"
            type="date"
            value={creationDate}
            onChange={(e) => setCreationDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="registrationNumber">Registration number</Label>
          <Input
            id="registrationNumber"
            name="registrationNumber"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxId">Tax ID</Label>
          <Input
            id="taxId"
            name="taxId"
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex items-center gap-2">
          <Checkbox
            id="isPublicBenefit"
            name="isPublicBenefit"
            checked={isPublicBenefit}
            onCheckedChange={(checked) => setIsPublicBenefit(checked === true)}
          />
          <Label htmlFor="isPublicBenefit" className="font-normal">
            Public benefit status
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="isNonProfit"
            name="isNonProfit"
            checked={isNonProfit}
            onCheckedChange={(checked) => setIsNonProfit(checked === true)}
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
