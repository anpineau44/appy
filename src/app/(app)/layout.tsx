import Link from "next/link";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/sign-out-button";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/organizations" className="text-lg font-semibold">
              Appy
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link
                href="/organizations"
                className="text-muted-foreground hover:text-foreground"
              >
                Organizations
              </Link>
              <Link
                href="/persons"
                className="text-muted-foreground hover:text-foreground"
              >
                Persons
              </Link>
              <Link
                href="/resources"
                className="text-muted-foreground hover:text-foreground"
              >
                Resources
              </Link>
              <Link
                href="/bookings"
                className="text-muted-foreground hover:text-foreground"
              >
                Bookings
              </Link>
              <Link
                href="/trainings"
                className="text-muted-foreground hover:text-foreground"
              >
                Trainings
              </Link>
              <Link
                href="/consulting"
                className="text-muted-foreground hover:text-foreground"
              >
                Consulting
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {session?.user && (
              <span className="text-muted-foreground">
                {session.user.name ?? session.user.email}
              </span>
            )}
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
