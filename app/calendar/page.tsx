import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAbsences } from "@/lib/sheets";
import CalendarView from "@/components/CalendarView";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const absences = await getAbsences();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Absence Calendar</h1>
        <p className="text-gray-500 mt-1">
          Monthly view of all approved absences, color-coded by type.
        </p>
      </div>
      <CalendarView absences={absences} />
    </div>
  );
}
