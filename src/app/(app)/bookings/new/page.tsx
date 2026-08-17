import { prisma } from "@/lib/prisma";
import { BookingForm } from "../booking-form";
import { createBooking } from "../actions";

export default async function NewBookingPage() {
  const [resources, organizations, persons] = await Promise.all([
    prisma.resource.findMany({ orderBy: { name: "asc" } }),
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New booking</h1>
      <BookingForm
        action={createBooking}
        resources={resources}
        organizations={organizations}
        persons={persons}
      />
    </div>
  );
}
