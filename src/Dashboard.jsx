import React from "react";
import {
  NotebookPen, ListTodo, School, Wallet, Sparkles,
  Calendar as CalendarIcon, LayoutGrid, ChevronRight, LogOut,
} from "lucide-react";

const CARDS = [
  { key: "journal", label: "Diary", desc: "Today's journal", icon: NotebookPen, color: "#4FB3A9" },
  { key: "todos", label: "To-Do", desc: "Tasks & reminders", icon: ListTodo, color: "#4F8FE8" },
  { key: "school", label: "School Food", desc: "Lunch & snacks", icon: School, color: "#D97757" },
  { key: "expenses", label: "Expenses", desc: "School spending", icon: Wallet, color: "#E8A93C" },
  { key: "habits", label: "Habits", desc: "Water, walking & more", icon: Sparkles, color: "#9B8FC7" },
  { key: "calendar", label: "Calendar", desc: "Browse any date", icon: CalendarIcon, color: "#6B7FA8" },
  { key: "dayfull", label: "Today, Full View", desc: "Everything at once", icon: LayoutGrid, color: "#E86A6A" },
];

// Props: username, onNavigate(cardKey), onLogout
export default function Dashboard({ username, onNavigate, onLogout }) {
  return (
    <div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Kalam:wght@700&family=Poppins:wght@400;500;600;700&display=swap');`}</style>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div className="diary-font" style={{ fontFamily: "'Kalam', cursive", fontSize: 24, color: "#3A3F4B" }}>
            Hi{username ? `, ${username}` : ""} 👋
          </div>
          <div style={{ fontSize: 12, color: "#8B8578" }}>What would you like to open?</div>
        </div>
        <button onClick={onLogout} style={{ background: "none", border: "none", cursor: "pointer" }} title="Log out">
          <LogOut size={18} color="#B8B2A5" />
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {CARDS.map(({ key, label, desc, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            style={{
              display: "flex", alignItems: "center", gap: 14, textAlign: "left",
              background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 16,
              padding: "16px 16px", cursor: "pointer", width: "100%",
            }}
          >
            <div style={{
              width: 46, height: 46, borderRadius: 13, background: color + "1E",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <Icon size={22} color={color} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#3A3F4B" }}>{label}</div>
              <div style={{ fontSize: 12, color: "#8B8578" }}>{desc}</div>
            </div>
            <ChevronRight size={18} color="#D6D0C2" />
          </button>
        ))}
      </div>
    </div>
  );
}
