import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateAbsenceStatus } from "@/lib/sheets";
import type { AbsenceStatus } from "@/types";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { status } = body as { status: AbsenceStatus };

    if (!["Pending", "Approved", "Denied"].includes(status)) {
      return NextResponse.json(
        { error: "status must be Pending, Approved, or Denied" },
        { status: 400 }
      );
    }

    await updateAbsenceStatus(params.id, status);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(`PATCH /api/absences/${params.id} error:`, err);
    return NextResponse.json({ error: "Failed to update absence" }, { status: 500 });
  }
}
