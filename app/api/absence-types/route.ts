import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAbsenceTypes } from "@/lib/sheets";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const types = await getAbsenceTypes();
    return NextResponse.json(types);
  } catch (err) {
    console.error("GET /api/absence-types error:", err);
    return NextResponse.json({ error: "Failed to fetch absence types" }, { status: 500 });
  }
}
