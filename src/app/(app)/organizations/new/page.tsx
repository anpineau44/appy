import { OrganizationForm } from "../organization-form";
import { createOrganization } from "../actions";

export default function NewOrganizationPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New organization</h1>
      <OrganizationForm action={createOrganization} />
    </div>
  );
}
