import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingForm } from "../../booking-form";
import { updateBooking } from "../../actions";

export default async function EditBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [booking, resources, organizations, persons] = await Promise.all([
    prisma.booking.findUnique({
      where: { id },
      include: {
        organizations: true,
        participants: true,
      },
    }),
    prisma.resource.findMany({ orderBy: { name: "asc" } }),
    prisma.organization.findMany({ orderBy: { name: "asc" } }),
    prisma.person.findMany({ orderBy: { lastName: "asc" } }),
  ]);

  if (!booking) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit booking</h1>
      <BookingForm
        action={updateBooking.bind(null, id)}
        booking={booking}
        resources={resources}
        organizations={organizations}
        persons={persons}
      />
    </div>
  );
}
