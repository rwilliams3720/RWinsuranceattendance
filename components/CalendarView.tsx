"use client";

import { useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  format,
  isSameMonth,
  parseISO,
  isWithinInterval,
} from "date-fns";
import type { Absence } from "@/types";

interface Props {
  absences: Absence[];
}

const TYPE_COLORS: Record<string, string> = {
  Vacation: "bg-blue-200 text-blue-900",
  Sick: "bg-red-200 text-red-900",
  Personal: "bg-purple-200 text-purple-900",
  Bereavement: "bg-gray-300 text-gray-900",
};

function colorFor(type: string): string {
  return TYPE_COLORS[type] ?? "bg-green-200 text-green-900";
}

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView({ absences }: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const current = new Date(year, month, 1);
  const days = eachDayOfInterval({ start: startOfMonth(current), end: endOfMonth(current) });

  // padding for first day of month
  const startPad = getDay(startOfMonth(current));

  const approved = absences.filter((a) => a.status === "Approved");

  function getAbsencesForDay(day: Date): Absence[] {
    return approved.filter((a) => {
      try {
        return isWithinInterval(day, {
          start: parseISO(a.startDate),
          end: parseISO(a.endDate),
        });
      } catch {
        return false;
      }
    });
  }

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          ‹
        </button>
        <h2 className="font-semibold text-gray-900">
          {MONTHS[month]} {year}
        </h2>
        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          ›
        </button>
      </div>

      {/* Legend */}
      <div className="px-4 py-2 border-b border-gray-50 flex flex-wrap gap-3">
        {Object.entries(TYPE_COLORS).map(([type, cls]) => (
          <span key={type} className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>
            {type}
          </span>
        ))}
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} className="border-b border-r border-gray-50 min-h-[80px]" />
        ))}

        {days.map((day) => {
          const dayAbsences = getAbsencesForDay(day);
          const isToday =
            day.getDate() === today.getDate() &&
            day.getMonth() === today.getMonth() &&
            day.getFullYear() === today.getFullYear();

          return (
            <div
              key={day.toISOString()}
              className={`border-b border-r border-gray-50 min-h-[80px] p-1 ${
                !isSameMonth(day, current) ? "bg-gray-50" : ""
              }`}
            >
              <div
                className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1 ${
                  isToday
                    ? "bg-blue-600 text-white"
                    : "text-gray-600"
                }`}
              >
                {format(day, "d")}
              </div>
              <div className="space-y-0.5">
                {dayAbsences.slice(0, 2).map((a) => (
                  <div
                    key={a.id}
                    className={`text-xs px-1 py-0.5 rounded truncate ${colorFor(a.type)}`}
                    title={`${a.employeeName} – ${a.type}`}
                  >
                    {a.employeeName?.split(" ")[0]}
                  </div>
                ))}
                {dayAbsences.length > 2 && (
                  <div className="text-xs text-gray-400 pl-1">
                    +{dayAbsences.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
