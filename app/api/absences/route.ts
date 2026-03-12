import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAbsences, createAbsence } from "@/lib/sheets";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const employeeId = searchParams.get("employeeId");

    let absences = await getAbsences();

    if (status) {
      absences = absences.filter((a) => a.status === status);
    }
    if (employeeId) {
      absences = absences.filter((a) => a.employeeId === employeeId);
    }

    return NextResponse.json(absences);
  } catch (err) {
    console.error("GET /api/absences error:", err);
    return NextResponse.json({ error: "Failed to fetch absences" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { employeeId, type, startDate, endDate, notes } = body;

    if (!employeeId || !type || !startDate || !endDate) {
      return NextResponse.json(
        { error: "employeeId, type, startDate and endDate are required" },
        { status: 400 }
      );
    }

    const absence = await createAbsence({
      employeeId,
      type,
      startDate,
      endDate,
      status: "Pending",
      notes: notes ?? "",
    });

    return NextResponse.json(absence, { status: 201 });
  } catch (err) {
    console.error("POST /api/absences error:", err);
    return NextResponse.json({ error: "Failed to create absence" }, { status: 500 });
  }
}
