import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDashboardStats, getAbsences } from "@/lib/sheets";
import StatCard from "@/components/StatCard";
import AbsenceTable from "@/components/AbsenceTable";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const [stats, absences] = await Promise.all([
    getDashboardStats(),
    getAbsences(),
  ]);

  const recentAbsences = absences
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {session.user?.name?.split(" ")[0]}. Here&apos;s what&apos;s happening today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Absences This Month"
          value={stats.totalThisMonth}
          icon="📅"
          color="blue"
        />
        <StatCard
          label="Pending Approvals"
          value={stats.pendingApprovals}
          icon="⏳"
          color="yellow"
        />
        <StatCard
          label="Currently Out"
          value={stats.currentlyOut}
          icon="🏠"
          color="purple"
        />
        <StatCard
          label="Upcoming This Week"
          value={stats.upcomingThisWeek}
          icon="📆"
          color="green"
        />
      </div>

      {/* Recent absences */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Recent Requests</h2>
        <a href="/absences" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View all →
        </a>
      </div>
      <AbsenceTable absences={recentAbsences} />
    </div>
  );
}
