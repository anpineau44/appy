"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AnnualImpact } from "@prisma/client";
import type { ActionState } from "../actions";

function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

function toNumberInputValue(value: unknown) {
  return value == null ? "" : String(value);
}

export function ImpactForm({
  action,
  report,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  report?: AnnualImpact;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [startDate, setStartDate] = useState(toDateInputValue(report?.startDate));
  const [endDate, setEndDate] = useState(toDateInputValue(report?.endDate));
  const [totalRevenue, setTotalRevenue] = useState(toNumberInputValue(report?.totalRevenue));
  const [privateDonations, setPrivateDonations] = useState(
    toNumberInputValue(report?.privateDonations),
  );
  const [corporateDonations, setCorporateDonations] = useState(
    toNumberInputValue(report?.corporateDonations),
  );
  const [earnedRevenue, setEarnedRevenue] = useState(toNumberInputValue(report?.earnedRevenue));
  const [grants, setGrants] = useState(toNumberInputValue(report?.grants));
  const [employees, setEmployees] = useState(toNumberInputValue(report?.employees));
  const [monthlyWorkingHours, setMonthlyWorkingHours] = useState(
    toNumberInputValue(report?.monthlyWorkingHours),
  );
  const [volunteers, setVolunteers] = useState(toNumberInputValue(report?.volunteers));
  const [monthlyVolunteerHours, setMonthlyVolunteerHours] = useState(
    toNumberInputValue(report?.monthlyVolunteerHours),
  );
  const [directBeneficiaries, setDirectBeneficiaries] = useState(
    toNumberInputValue(report?.directBeneficiaries),
  );
  const [indirectBeneficiaries, setIndirectBeneficiaries] = useState(
    toNumberInputValue(report?.indirectBeneficiaries),
  );
  const [appyContribution, setAppyContribution] = useState(report?.appyContribution ?? false);

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate">Period start *</Label>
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
          <Label htmlFor="endDate">Period end *</Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-md border p-4">
        <h3 className="text-sm font-medium">Revenue</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="totalRevenue">Total revenue</Label>
            <Input
              id="totalRevenue"
              name="totalRevenue"
              type="number"
              min={0}
              step="0.01"
              value={totalRevenue}
              onChange={(e) => setTotalRevenue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="earnedRevenue">Earned revenue</Label>
            <Input
              id="earnedRevenue"
              name="earnedRevenue"
              type="number"
              min={0}
              step="0.01"
              value={earnedRevenue}
              onChange={(e) => setEarnedRevenue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="privateDonations">Private donations</Label>
            <Input
              id="privateDonations"
              name="privateDonations"
              type="number"
              min={0}
              step="0.01"
              value={privateDonations}
              onChange={(e) => setPrivateDonations(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="corporateDonations">Corporate donations</Label>
            <Input
              id="corporateDonations"
              name="corporateDonations"
              type="number"
              min={0}
              step="0.01"
              value={corporateDonations}
              onChange={(e) => setCorporateDonations(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="grants">Grants</Label>
            <Input
              id="grants"
              name="grants"
              type="number"
              min={0}
              step="0.01"
              value={grants}
              onChange={(e) => setGrants(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-md border p-4">
        <h3 className="text-sm font-medium">Workforce</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="employees">Employees</Label>
            <Input
              id="employees"
              name="employees"
              type="number"
              min={0}
              step={1}
              value={employees}
              onChange={(e) => setEmployees(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthlyWorkingHours">Monthly working hours</Label>
            <Input
              id="monthlyWorkingHours"
              name="monthlyWorkingHours"
              type="number"
              min={0}
              step="0.01"
              value={monthlyWorkingHours}
              onChange={(e) => setMonthlyWorkingHours(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="volunteers">Volunteers</Label>
            <Input
              id="volunteers"
              name="volunteers"
              type="number"
              min={0}
              step={1}
              value={volunteers}
              onChange={(e) => setVolunteers(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthlyVolunteerHours">Monthly volunteer hours</Label>
            <Input
              id="monthlyVolunteerHours"
              name="monthlyVolunteerHours"
              type="number"
              min={0}
              step="0.01"
              value={monthlyVolunteerHours}
              onChange={(e) => setMonthlyVolunteerHours(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-md border p-4">
        <h3 className="text-sm font-medium">Beneficiaries</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="directBeneficiaries">Direct beneficiaries</Label>
            <Input
              id="directBeneficiaries"
              name="directBeneficiaries"
              type="number"
              min={0}
              step={1}
              value={directBeneficiaries}
              onChange={(e) => setDirectBeneficiaries(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="indirectBeneficiaries">Indirect beneficiaries</Label>
            <Input
              id="indirectBeneficiaries"
              name="indirectBeneficiaries"
              type="number"
              min={0}
              step={1}
              value={indirectBeneficiaries}
              onChange={(e) => setIndirectBeneficiaries(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="appyContribution"
          name="appyContribution"
          checked={appyContribution}
          onCheckedChange={(checked) => setAppyContribution(checked === true)}
        />
        <Label htmlFor="appyContribution" className="font-normal">
          Appy contributed to this impact
        </Label>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : report ? "Save changes" : "Add report"}
      </Button>
    </form>
  );
}
