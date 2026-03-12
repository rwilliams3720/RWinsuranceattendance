"use client";

import { useState } from "react";
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Absence } from "@/types";

interface Props {
  initialAbsences: Absence[];
}

function duration(start: string, end: string): number {
  try {
    return differenceInCalendarDays(parseISO(end), parseISO(start)) + 1;
  } catch {
    return 0;
  }
}

export default function ManagerPanel({ initialAbsences }: Props) {
  const [absences, setAbsences] = useState(initialAbsences);
  const [loading, setLoading] = useState<string | null>(null);

  const pending = absences.filter((a) => a.status === "Pending");

  const updateStatus = async (id: string, status: "Approved" | "Denied") => {
    setLoading(id + status);
    try {
      const res = await fetch(`/api/absences/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update");
      setAbsences((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } catch {
      alert("Failed to update absence status. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  if (pending.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-10 text-center text-gray-400">
        <p className="text-lg font-medium">No pending approvals</p>
        <p className="text-sm mt-1">All absence requests have been reviewed.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-700 bg-yellow-50 border border-yellow-200 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" />
          {pending.length} pending approval{pending.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="divide-y divide-gray-50">
        {pending.map((a) => (
          <div key={a.id} className="p-4 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900">{a.employeeName}</p>
              <p className="text-sm text-gray-500 mt-0.5">
                {a.type} &middot; {a.startDate} → {a.endDate} &middot;{" "}
                <span className="font-medium text-gray-700">
                  {duration(a.startDate, a.endDate)} day{duration(a.startDate, a.endDate) !== 1 ? "s" : ""}
                </span>
              </p>
              {a.notes && (
                <p className="text-xs text-gray-400 mt-1 truncate max-w-sm">{a.notes}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => updateStatus(a.id, "Approved")}
                disabled={!!loading}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading === a.id + "Approved" ? "…" : "Approve"}
              </button>
              <button
                onClick={() => updateStatus(a.id, "Denied")}
                disabled={!!loading}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded-lg border border-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading === a.id + "Denied" ? "…" : "Deny"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
