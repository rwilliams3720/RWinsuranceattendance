import { useState, useMemo } from "react";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function getDayOfWeek(year, month, day) {
  return new Date(year, month, day).getDay();
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 8, border: "1px solid #e0e0e0",
      padding: "16px 20px", flex: 1, minWidth: 120,
    }}>
      <div style={{ fontSize: 12, color: "#5f6368", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const thStyle = {
  padding: "8px 4px",
  borderBottom: "2px solid #e0e0e0",
  borderRight: "1px solid #e0e0e0",
  fontWeight: 600,
  fontSize: 11,
  textAlign: "center",
  userSelect: "none",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: 0,
  borderBottom: "1px solid #e0e0e0",
  borderRight: "1px solid #e0e0e0",
  fontSize: 13,
};

export default function App() {
  const today = new Date();

  const [employees, setEmployees] = useState([
    { id: 1, name: "Sarah Johnson", absences: [] },
    { id: 2, name: "Marcus Rivera", absences: [] },
    { id: 3, name: "Taylor Kim", absences: [] },
  ]);
  const [newName, setNewName] = useState("");
  const [nextId, setNextId] = useState(4);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState(null);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const addEmployee = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setEmployees((prev) => [...prev, { id: nextId, name: trimmed, absences: [] }]);
    setNextId((n) => n + 1);
    setNewName("");
  };

  const removeEmployee = (id) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleAbsence = (empId, dateKey) => {
    setEmployees((prev) =>
      prev.map((e) => {
        if (e.id !== empId) return e;
        const has = e.absences.includes(dateKey);
        return {
          ...e,
          absences: has
            ? e.absences.filter((d) => d !== dateKey)
            : [...e.absences, dateKey].sort(),
        };
      })
    );
  };

  const filtered = useMemo(
    () => employees.filter((e) => e.name.toLowerCase().includes(search.toLowerCase())),
    [employees, search]
  );

  const totalAbsences = employees.reduce((sum, e) => sum + e.absences.length, 0);
  const thisMonthAbsences = employees.reduce(
    (sum, e) => sum + e.absences.filter((d) => d.startsWith(monthPrefix)).length,
    0
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f1f3f4", fontFamily: "Arial, sans-serif" }}>

      {/* Top bar */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #e0e0e0",
        padding: "0 24px", display: "flex", alignItems: "center", gap: 16, height: 64,
      }}>
        <div style={{
          width: 36, height: 36, background: "#1a73e8", borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, color: "#fff", fontWeight: 700, flexShrink: 0,
        }}>A</div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 600, color: "#202124", lineHeight: 1.2 }}>RW Insurance</div>
          <div style={{ fontSize: 12, color: "#5f6368" }}>Employee Attendance Tracker</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{
          background: "#f1f3f4", borderRadius: 24, padding: "8px 16px",
          display: "flex", alignItems: "center", gap: 8, border: "1px solid #e0e0e0",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees..."
            style={{
              background: "none", border: "none", outline: "none",
              fontSize: 14, color: "#202124", width: 180,
            }}
          />
        </div>
      </div>

      <div style={{ padding: "24px 24px 48px" }}>

        {/* Stat cards */}
        <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total Employees" value={employees.length} color="#1a73e8" />
          <StatCard label="All-Time Absences" value={totalAbsences} color="#ea4335" />
          <StatCard label={`${MONTHS[viewMonth]} Absences`} value={thisMonthAbsences} color="#f9ab00" />
          <StatCard
            label="Avg Absences / Employee"
            value={employees.length > 0 ? (totalAbsences / employees.length).toFixed(1) : "0"}
            color="#34a853"
          />
        </div>

        {/* Add employee */}
        <div style={{
          background: "#fff", borderRadius: 8, border: "1px solid #e0e0e0",
          padding: "14px 20px", marginBottom: 20,
          display: "flex", gap: 12, alignItems: "center",
        }}>
          <span style={{ fontSize: 13, color: "#5f6368", fontWeight: 500, whiteSpace: "nowrap" }}>
            Add Employee
          </span>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addEmployee()}
            placeholder="Enter full name..."
            style={{
              flex: 1, border: "1px solid #dadce0", borderRadius: 6,
              padding: "8px 12px", fontSize: 14, outline: "none", color: "#202124",
            }}
          />
          <button
            onClick={addEmployee}
            style={{
              background: "#1a73e8", border: "none", borderRadius: 6, color: "#fff",
              padding: "8px 24px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}
          >
            + Add
          </button>
        </div>

        {/* Spreadsheet */}
        <div style={{ background: "#fff", borderRadius: 8, border: "1px solid #e0e0e0", overflow: "hidden" }}>

          {/* Month navigation */}
          <div style={{
            padding: "12px 20px", borderBottom: "1px solid #e0e0e0",
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
          }}>
            <button onClick={prevMonth} style={{
              background: "none", border: "1px solid #dadce0", borderRadius: 6,
              padding: "5px 14px", cursor: "pointer", fontSize: 17, color: "#5f6368", lineHeight: 1,
            }}>‹</button>
            <span style={{ fontSize: 16, fontWeight: 600, color: "#202124", minWidth: 170, textAlign: "center" }}>
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button onClick={nextMonth} style={{
              background: "none", border: "1px solid #dadce0", borderRadius: 6,
              padding: "5px 14px", cursor: "pointer", fontSize: 17, color: "#5f6368", lineHeight: 1,
            }}>›</button>
            <span style={{
              marginLeft: 8, padding: "4px 12px", background: "#f1f3f4",
              borderRadius: 20, fontSize: 12, color: "#5f6368",
            }}>
              Click a cell to mark / unmark an absence
            </span>
          </div>

          {/* Scrollable grid */}
          <div style={{ overflowX: "auto" }}>
            <table style={{
              borderCollapse: "collapse",
              width: "100%",
              minWidth: `${220 + daysInMonth * 38}px`,
            }}>
              <thead>
                <tr style={{ background: "#f8f9fa" }}>
                  <th style={{
                    ...thStyle,
                    width: 220, textAlign: "left",
                    padding: "10px 16px",
                    position: "sticky", left: 0,
                    background: "#f8f9fa", zIndex: 3,
                    borderRight: "2px solid #e0e0e0",
                  }}>
                    EMPLOYEE NAME
                  </th>
                  {days.map((day) => {
                    const dow = getDayOfWeek(viewYear, viewMonth, day);
                    const isWeekend = dow === 0 || dow === 6;
                    const isToday =
                      day === today.getDate() &&
                      viewMonth === today.getMonth() &&
                      viewYear === today.getFullYear();
                    return (
                      <th key={day} style={{
                        ...thStyle,
                        width: 38,
                        background: isToday ? "#e8f0fe" : isWeekend ? "#f1f3f4" : "#f8f9fa",
                        color: isToday ? "#1a73e8" : isWeekend ? "#9aa0a6" : "#5f6368",
                        borderBottom: isToday ? "2px solid #1a73e8" : "2px solid #e0e0e0",
                        verticalAlign: "bottom",
                        paddingBottom: 6,
                      }}>
                        <div style={{ fontSize: 9, letterSpacing: 0.5, marginBottom: 2 }}>
                          {DAYS_OF_WEEK[dow]}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: isToday ? 700 : 500 }}>{day}</div>
                      </th>
                    );
                  })}
                  <th style={{
                    ...thStyle,
                    width: 64,
                    background: "#f8f9fa",
                    color: "#5f6368",
                    borderLeft: "2px solid #e0e0e0",
                  }}>
                    TOTAL
                  </th>
                </tr>
              </thead>

              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={daysInMonth + 2}
                      style={{ textAlign: "center", padding: 40, color: "#9aa0a6", fontSize: 14 }}
                    >
                      No employees found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((emp, rowIdx) => {
                    const rowBg = rowIdx % 2 === 0 ? "#fff" : "#fafafa";
                    const monthCount = emp.absences.filter((d) => d.startsWith(monthPrefix)).length;
                    return (
                      <tr key={emp.id}>
                        {/* Name cell */}
                        <td style={{
                          ...tdStyle,
                          position: "sticky", left: 0,
                          background: rowBg, zIndex: 1,
                          borderRight: "2px solid #e0e0e0",
                          padding: "0 12px 0 16px",
                          height: 42,
                        }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{
                                width: 28, height: 28, borderRadius: "50%",
                                background: "#e8f0fe", flexShrink: 0,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 10, fontWeight: 700, color: "#1a73e8",
                              }}>
                                {emp.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                              </div>
                              <span style={{
                                fontSize: 13, fontWeight: 500, color: "#202124",
                                whiteSpace: "nowrap", overflow: "hidden",
                                textOverflow: "ellipsis", maxWidth: 140,
                              }}>
                                {emp.name}
                              </span>
                            </div>
                            <button
                              onClick={() => removeEmployee(emp.id)}
                              title="Remove employee"
                              style={{
                                background: "none", border: "none", cursor: "pointer",
                                color: "#dadce0", fontSize: 18, padding: "2px 4px",
                                lineHeight: 1, flexShrink: 0,
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "#ea4335")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "#dadce0")}
                            >
                              ×
                            </button>
                          </div>
                        </td>

                        {/* Day cells */}
                        {days.map((day) => {
                          const dow = getDayOfWeek(viewYear, viewMonth, day);
                          const isWeekend = dow === 0 || dow === 6;
                          const dateKey = `${monthPrefix}-${String(day).padStart(2, "0")}`;
                          const isAbsent = emp.absences.includes(dateKey);
                          const isToday =
                            day === today.getDate() &&
                            viewMonth === today.getMonth() &&
                            viewYear === today.getFullYear();
                          const cellId = `${emp.id}-${day}`;
                          const isHovered = hovered === cellId;

                          let bg = "transparent";
                          if (isAbsent) bg = "#fce8e6";
                          else if (isToday) bg = "#e8f0fe";
                          else if (isWeekend) bg = "#f8f9fa";
                          if (isHovered && !isAbsent) bg = "#f1f3f4";

                          return (
                            <td
                              key={day}
                              onClick={() => toggleAbsence(emp.id, dateKey)}
                              onMouseEnter={() => setHovered(cellId)}
                              onMouseLeave={() => setHovered(null)}
                              title={
                                isAbsent
                                  ? `${emp.name} absent on ${dateKey} — click to remove`
                                  : `Mark ${emp.name} absent on ${dateKey}`
                              }
                              style={{
                                ...tdStyle,
                                background: bg,
                                textAlign: "center",
                                cursor: "pointer",
                                width: 38,
                                height: 42,
                                transition: "background 0.1s",
                              }}
                            >
                              {isAbsent && (
                                <div style={{
                                  width: 20, height: 20, borderRadius: "50%",
                                  background: "#ea4335", margin: "0 auto",
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                }}>
                                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />
                                </div>
                              )}
                            </td>
                          );
                        })}

                        {/* Monthly total */}
                        <td style={{
                          ...tdStyle,
                          textAlign: "center",
                          fontWeight: 700,
                          fontSize: 14,
                          color:
                            monthCount >= 5 ? "#ea4335" :
                            monthCount >= 3 ? "#f9ab00" :
                            monthCount > 0 ? "#202124" : "#dadce0",
                          background: rowBg,
                          borderLeft: "2px solid #e0e0e0",
                          width: 64,
                        }}>
                          {monthCount > 0 ? monthCount : "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {/* Daily totals footer */}
              {filtered.length > 0 && (
                <tfoot>
                  <tr style={{ background: "#f8f9fa" }}>
                    <td style={{
                      ...tdStyle,
                      position: "sticky", left: 0,
                      background: "#f8f9fa", zIndex: 1,
                      padding: "8px 16px",
                      fontWeight: 700, fontSize: 11,
                      color: "#5f6368", letterSpacing: 0.5,
                      borderTop: "2px solid #e0e0e0",
                      borderRight: "2px solid #e0e0e0",
                    }}>
                      DAILY TOTAL
                    </td>
                    {days.map((day) => {
                      const dateKey = `${monthPrefix}-${String(day).padStart(2, "0")}`;
                      const count = filtered.filter((e) => e.absences.includes(dateKey)).length;
                      return (
                        <td key={day} style={{
                          ...tdStyle,
                          textAlign: "center",
                          fontWeight: 700,
                          fontSize: 12,
                          color: count >= 3 ? "#ea4335" : count > 0 ? "#f9ab00" : "#dadce0",
                          borderTop: "2px solid #e0e0e0",
                          height: 36,
                        }}>
                          {count > 0 ? count : ""}
                        </td>
                      );
                    })}
                    <td style={{
                      ...tdStyle,
                      textAlign: "center",
                      fontWeight: 700, fontSize: 14,
                      color: thisMonthAbsences > 0 ? "#ea4335" : "#dadce0",
                      borderTop: "2px solid #e0e0e0",
                      borderLeft: "2px solid #e0e0e0",
                    }}>
                      {thisMonthAbsences > 0 ? thisMonthAbsences : "—"}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* Legend */}
        <div style={{ marginTop: 14, display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          {[
            { bg: "#fce8e6", border: "#f28b82", label: "Absent" },
            { bg: "#e8f0fe", border: "#a8c7fa", label: "Today" },
            { bg: "#f8f9fa", border: "#e0e0e0", label: "Weekend" },
          ].map(({ bg, border, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 16, height: 16, background: bg, border: `1px solid ${border}`, borderRadius: 3 }} />
              <span style={{ fontSize: 12, color: "#5f6368" }}>{label}</span>
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#f9ab00" }} />
            <span style={{ fontSize: 12, color: "#5f6368" }}>3–4 absences (warning)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#ea4335" }} />
            <span style={{ fontSize: 12, color: "#5f6368" }}>5+ absences (critical)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
