import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AbsenceForm from "@/components/AbsenceForm";

export default async function NewAbsencePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Request Absence</h1>
        <p className="text-gray-500 mt-1">
          Submit a new absence request. It will be reviewed by a manager.
        </p>
      </div>
      <AbsenceForm />
    </div>
  );
}
