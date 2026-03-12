import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAbsences } from "@/lib/sheets";
import AbsenceTable from "@/components/AbsenceTable";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AbsencesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const absences = await getAbsences();
  const sorted = absences.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Absences</h1>
          <p className="text-gray-500 mt-1">{absences.length} total records</p>
        </div>
        <Link
          href="/absences/new"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + New Request
        </Link>
      </div>
      <AbsenceTable absences={sorted} />
    </div>
  );
}
