import React, { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft, ChevronRight, NotebookPen, ListTodo, School,
  Wallet, Sparkles, Check, Droplet,
} from "lucide-react";
import { storage } from "./lib/storage";

function fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function prettyDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// Props: date (Date object), onChangeDate(Date), onEditSection(sectionKey)
export default function DayFullView({ date, onChangeDate, onEditSection }) {
  const dateStr = fmtDate(date);
  const [diary, setDiary] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [habitEntries, setHabitEntries] = useState({});
  const [habitDefs, setHabitDefs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [diaryRes, expRes, habitRes, defs] = await Promise.all([
      storage.get(`diary:${dateStr}`),
      storage.get(`expenses:${dateStr}`),
      storage.get(`habits:${dateStr}`),
      storage.getHabitDefs(),
    ]);
    setDiary(diaryRes ? JSON.parse(diaryRes.value) : {});
    setExpenses(expRes ? JSON.parse(expRes.value) : []);
    setHabitEntries(habitRes ? JSON.parse(habitRes.value) : {});
    setHabitDefs(defs);
    setLoading(false);
  }, [dateStr]);

  useEffect(() => { load(); }, [load]);

  const changeDay = (delta) => {
    const nd = new Date(date);
    nd.setDate(nd.getDate() + delta);
    onChangeDate(nd);
  };

  const expenseTotal = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const todos = diary.todos || [];
  const lunch = diary.lunch || [];
  const snacks = diary.snacks || [];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <button onClick={() => changeDay(-1)} style={navBtnStyle}><ChevronLeft size={18} color="#6B7FA8" /></button>
        <div style={{ textAlign: "center" }}>
          <div className="diary-font" style={{ fontFamily: "'Kalam', cursive", fontSize: 18, color: "#3A3F4B", fontWeight: 700 }}>
            {prettyDate(date)}
          </div>
        </div>
        <button onClick={() => changeDay(1)} style={navBtnStyle}><ChevronRight size={18} color="#6B7FA8" /></button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", color: "#B8B2A5", padding: 40 }}>Loading…</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          <SectionCard icon={NotebookPen} title="Diary" color="#4FB3A9" onEdit={() => onEditSection("journal")}>
            {diary.journal?.trim() ? (
              <p className="diary-font" style={{ fontFamily: "'Kalam', cursive", fontSize: 15, color: "#3A3F4B", lineHeight: "22px", margin: 0, whiteSpace: "pre-wrap" }}>
                {diary.journal.length > 220 ? diary.journal.slice(0, 220) + "…" : diary.journal}
              </p>
            ) : <EmptyText text="No journal entry yet." />}
            {diary.steps ? <div style={{ fontSize: 12, color: "#8B8578", marginTop: 6 }}>👣 {diary.steps} steps</div> : null}
          </SectionCard>

          <SectionCard icon={ListTodo} title="To-Do" color="#4F8FE8" onEdit={() => onEditSection("todos")}>
            {todos.length === 0 ? <EmptyText text="No tasks added." /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {todos.map((t) => <MiniCheckRow key={t.id} text={t.text} done={t.done} />)}
              </div>
            )}
          </SectionCard>

          <SectionCard icon={School} title="School Food" color="#D97757" onEdit={() => onEditSection("school")}>
            <MiniLabel text="LUNCH" />
            {lunch.length === 0 ? <EmptyText text="No lunch items." /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }}>
                {lunch.map((t) => <MiniCheckRow key={t.id} text={t.text} done={t.done} />)}
              </div>
            )}
            <MiniLabel text="SNACKS" />
            {snacks.length === 0 ? <EmptyText text="No snack items." /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {snacks.map((t) => <MiniCheckRow key={t.id} text={t.text} done={t.done} />)}
              </div>
            )}
          </SectionCard>

          <SectionCard icon={Wallet} title="Expenses" color="#E8A93C" onEdit={() => onEditSection("expenses")}>
            {expenses.length === 0 ? <EmptyText text="No expenses logged." /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {expenses.map((e) => (
                  <div key={e.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#3A3F4B" }}>
                    <span>{e.item}</span>
                    <span style={{ fontWeight: 700, color: "#D97757" }}>₹{Number(e.amount).toFixed(0)}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, borderTop: "1px dashed #EDE9DD", paddingTop: 6, marginTop: 2 }}>
                  <span>Total</span>
                  <span style={{ color: "#D97757" }}>₹{expenseTotal.toFixed(0)}</span>
                </div>
              </div>
            )}
          </SectionCard>

          <SectionCard icon={Sparkles} title="Habits" color="#9B8FC7" onEdit={() => onEditSection("habits")}>
            {habitDefs.length === 0 ? <EmptyText text="No habits set up." /> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {habitDefs.map((h) => {
                  if (h.type === "quantity") {
                    const val = Number(habitEntries[h.id]) || 0;
                    const reached = val >= (h.goal || 1);
                    return (
                      <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: reached ? "#4FB3A9" : "#3A3F4B" }}>
                        <Droplet size={13} color={reached ? "#4FB3A9" : "#B8B2A5"} />
                        {h.name}: {val}{h.unit} / {h.goal}{h.unit}
                      </div>
                    );
                  }
                  return <MiniCheckRow key={h.id} text={h.name} done={!!habitEntries[h.id]} />;
                })}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}

function SectionCard({ icon: Icon, title, color, onEdit, children }) {
  return (
    <div style={{ background: "#FFFEFC", border: "1px solid #EDE9DD", borderRadius: 14, padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon size={16} color={color} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#3A3F4B" }}>{title}</span>
        </div>
        <button onClick={onEdit} style={{
          fontSize: 11, fontWeight: 600, color, background: color + "15",
          border: "none", borderRadius: 8, padding: "5px 10px", cursor: "pointer",
        }}>
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

function MiniCheckRow({ text, done }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
      <div style={{
        width: 16, height: 16, borderRadius: 5, border: `2px solid ${done ? "#4FB3A9" : "#D6D0C2"}`,
        background: done ? "#4FB3A9" : "transparent", display: "flex", alignItems: "center",
        justifyContent: "center", flexShrink: 0,
      }}>
        {done && <Check size={11} color="#fff" />}
      </div>
      <span style={{ color: done ? "#B8B2A5" : "#3A3F4B", textDecoration: done ? "line-through" : "none" }}>{text}</span>
    </div>
  );
}
function MiniLabel({ text }) {
  return <div style={{ fontSize: 10, color: "#B8B2A5", fontWeight: 700, marginBottom: 4 }}>{text}</div>;
}
function EmptyText({ text }) {
  return <div style={{ fontSize: 12, color: "#C4BFB2", fontStyle: "italic" }}>{text}</div>;
}

const navBtnStyle = {
  width: 32, height: 32, borderRadius: "50%", border: "none", background: "#F1EFEA",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
};
