import { google } from "googleapis";
import type { Employee, Absence, AbsenceType } from "@/types";

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID!;

function getAuth() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: privateKey,
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: "v4", auth });
}

// ─── Employees ────────────────────────────────────────────────────────────────

export async function getEmployees(): Promise<Employee[]> {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Employees!A2:E",
  });
  const rows = res.data.values ?? [];
  return rows.map((row) => ({
    id: row[0] ?? "",
    name: row[1] ?? "",
    department: row[2] ?? "",
    email: row[3] ?? "",
    manager: row[4] ?? "",
  }));
}

// ─── Absence Types ────────────────────────────────────────────────────────────

export async function getAbsenceTypes(): Promise<AbsenceType[]> {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "AbsenceTypes!A2:B",
  });
  const rows = res.data.values ?? [];
  return rows.map((row) => ({
    id: row[0] ?? "",
    label: row[1] ?? "",
  }));
}

// ─── Absences ─────────────────────────────────────────────────────────────────

export async function getAbsences(): Promise<Absence[]> {
  const sheets = await getSheetsClient();
  const [absenceRes, employeeRes] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Absences!A2:H",
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Employees!A2:B",
    }),
  ]);

  const employeeMap = new Map<string, string>(
    (employeeRes.data.values ?? []).map((r) => [r[0], r[1]])
  );

  const rows = absenceRes.data.values ?? [];
  return rows.map((row) => ({
    id: row[0] ?? "",
    employeeId: row[1] ?? "",
    employeeName: employeeMap.get(row[1]) ?? "",
    type: row[2] ?? "",
    startDate: row[3] ?? "",
    endDate: row[4] ?? "",
    status: (row[5] ?? "Pending") as Absence["status"],
    notes: row[6] ?? "",
    submittedAt: row[7] ?? "",
  }));
}

export async function createAbsence(
  data: Omit<Absence, "id" | "employeeName" | "submittedAt">
): Promise<Absence> {
  const sheets = await getSheetsClient();

  // Generate a simple unique ID
  const id = `ABS-${Date.now()}`;
  const submittedAt = new Date().toISOString();

  const values = [
    [id, data.employeeId, data.type, data.startDate, data.endDate, data.status, data.notes, submittedAt],
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: "Absences!A:H",
    valueInputOption: "RAW",
    requestBody: { values },
  });

  return { id, ...data, submittedAt };
}

export async function updateAbsenceStatus(
  id: string,
  status: Absence["status"]
): Promise<void> {
  const sheets = await getSheetsClient();

  // Find the row number for this absence ID
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Absences!A:A",
  });

  const rows = res.data.values ?? [];
  const rowIndex = rows.findIndex((r) => r[0] === id);
  if (rowIndex === -1) throw new Error(`Absence ${id} not found`);

  // Row 1 is header, rows start at index 0, so sheet row = rowIndex + 1
  // But rowIndex 0 is the first data row (row 2 in sheet), so rowIndex + 2
  const sheetRow = rowIndex + 1; // rowIndex already accounts for 0-based array; row 0 = sheet row 1 (header)
  // Actually: rows array includes row 2 onward (A2:A), so index 0 = row 2
  // sheetRow in A1 notation:
  const cellRef = `Absences!F${rowIndex + 2}`; // +1 for 1-based, +1 for header

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: cellRef,
    valueInputOption: "RAW",
    requestBody: { values: [[status]] },
  });
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const absences = await getAbsences();
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  // End of current week (next 7 days)
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().split("T")[0];

  const totalThisMonth = absences.filter(
    (a) => a.startDate >= startOfMonth || a.endDate >= startOfMonth
  ).length;

  const pendingApprovals = absences.filter((a) => a.status === "Pending").length;

  const currentlyOut = absences.filter(
    (a) =>
      a.status === "Approved" &&
      a.startDate <= todayStr &&
      a.endDate >= todayStr
  ).length;

  const upcomingThisWeek = absences.filter(
    (a) =>
      a.status === "Approved" &&
      a.startDate > todayStr &&
      a.startDate <= nextWeekStr
  ).length;

  return { totalThisMonth, pendingApprovals, currentlyOut, upcomingThisWeek };
}
