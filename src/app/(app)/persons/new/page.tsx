import { PersonForm } from "../person-form";
import { createPerson } from "../actions";

export default function NewPersonPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New person</h1>
      <PersonForm action={createPerson} />
    </div>
  );
}
