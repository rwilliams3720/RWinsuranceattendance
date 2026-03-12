export interface Employee {
  id: string;
  name: string;
  department: string;
  email: string;
  manager: string;
}

export interface Absence {
  id: string;
  employeeId: string;
  employeeName?: string; // joined from Employees sheet
  type: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  status: "Pending" | "Approved" | "Denied";
  notes: string;
  submittedAt: string; // ISO timestamp
}

export interface AbsenceType {
  id: string;
  label: string;
}

export interface DashboardStats {
  totalThisMonth: number;
  pendingApprovals: number;
  currentlyOut: number;
  upcomingThisWeek: number;
}

export type AbsenceStatus = "Pending" | "Approved" | "Denied";
