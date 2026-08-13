import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, BookOpen, ListTodo, Wallet, Sparkles } from "lucide-react";
import { storage } from "./lib/storage";

function fmtMonth(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Props: onSelectDate(dateObj) — called when the user clicks a day
export default function CalendarView({ onSelectDate }) {
  const [viewMonth, setViewMonth] = useState(new Date());
  const [summary, setSummary] = useState({}); // { "YYYY-MM-DD": {...} }
  const [loading, setLoading] = useState(true);

  const monthStr = fmtMonth(viewMonth);
  const todayStr = fmtDate(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    const days = await storage.getMonthSummary(monthStr);
    const map = {};
    days.forEach((d) => { map[d.date] = d; });
    setSummary(map);
    setLoading(false);
  }, [monthStr]);

  useEffect(() => { load(); }, [load]);

  const changeMonth = (delta) => {
    const nd = new Date(viewMonth);
    nd.setMonth(nd.getMonth() + delta);
    setViewMonth(nd);
  };

  // Build calendar grid
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <button onClick={() => changeMonth(-1)} style={navBtnStyle}><ChevronLeft size={18} color="#6B7FA8" /></button>
        <div className="diary-font" style={{ fontFamily: "'Kalam', cursive", fontSize: 20, color: "#3A3F4B", fontWeight: 700 }}>
          {viewMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>
        <button onClick={() => changeMonth(1)} style={navBtnStyle}><ChevronRight size={18} color="#6B7FA8" /></button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 11, color: "#B8B2A5", fontWeight: 700 }}>{d}</div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, opacity: loading ? 0.5 : 1 }}>
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const dateObj = new Date(year, month, d);
          const dateStr = fmtDate(dateObj);
          const info = summary[dateStr];
          const isToday = dateStr === todayStr;
          const hasData = info && (info.hasJournal || info.todoCount > 0 || info.expenseTotal > 0 || info.habitCount > 0);

          return (
            <button
              key={i}
              onClick={() => onSelectDate(dateObj)}
              style={{
                aspectRatio: "1", borderRadius: 10, border: isToday ? "2px solid #4FB3A9" : "1px solid #EDE9DD",
                background: hasData ? "#4FB3A90F" : "#FBF9F5", cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                padding: 2, position: "relative",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: isToday ? 700 : 500, color: isToday ? "#4FB3A9" : "#3A3F4B" }}>{d}</span>
              {info && (
                <div style={{ display: "flex", gap: 2, marginTop: 2 }}>
                  {info.hasJournal && <Dot color="#4FB3A9" />}
                  {info.todoCount > 0 && <Dot color="#4F8FE8" />}
                  {info.expenseTotal > 0 && <Dot color="#D97757" />}
                  {info.habitCount > 0 && <Dot color="#E8A93C" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 18, flexWrap: "wrap", fontSize: 11, color: "#8B8578" }}>
        <Legend color="#4FB3A9" icon={BookOpen} label="Diary" />
        <Legend color="#4F8FE8" icon={ListTodo} label="To-Do" />
        <Legend color="#D97757" icon={Wallet} label="Expense" />
        <Legend color="#E8A93C" icon={Sparkles} label="Habits" />
      </div>
    </div>
  );
}

function Dot({ color }) {
  return <div style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />;
}
function Legend({ color, icon: Icon, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <Icon size={12} color={color} />
      <span>{label}</span>
    </div>
  );
}

const navBtnStyle = {
  width: 32, height: 32, borderRadius: "50%", border: "none", background: "#F1EFEA",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
};
