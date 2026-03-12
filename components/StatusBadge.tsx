"use client";

import clsx from "clsx";
import type { AbsenceStatus } from "@/types";

interface Props {
  status: AbsenceStatus;
}

const styles: Record<AbsenceStatus, string> = {
  Pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
  Approved: "bg-green-100 text-green-800 border border-green-200",
  Denied: "bg-red-100 text-red-800 border border-red-200",
};

export default function StatusBadge({ status }: Props) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}
