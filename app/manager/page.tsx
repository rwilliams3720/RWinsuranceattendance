import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAbsences } from "@/lib/sheets";
import ManagerPanel from "@/components/ManagerPanel";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const absences = await getAbsences();
  const pending = absences.filter((a) => a.status === "Pending");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manager Panel</h1>
        <p className="text-gray-500 mt-1">
          Review and approve or deny pending absence requests.
        </p>
      </div>
      <ManagerPanel initialAbsences={pending} />
    </div>
  );
}
