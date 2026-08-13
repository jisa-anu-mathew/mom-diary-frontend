import React, { useState, useEffect, useRef, useCallback } from "react";
import { storage, login, register, isLoggedIn, logout, getUsername } from "./lib/storage";
import Habits from "./Habits";
import CalendarView from "./CalendarView";
import Dashboard from "./Dashboard";
import DayFullView from "./DayFullView";
import {
  ChevronLeft, ChevronRight, Plus, Trash2, Check, NotebookPen,
  ListTodo, School, Wallet, Heart, Star, Sun, Cloud, Coffee,
  BookOpen, Backpack, Apple, Bus, Smile, Cake, Music, Umbrella,
  Gift, Sparkles, Moon, Footprints, Lock, LayoutGrid, User,
} from "lucide-react";

const STICKER_ICONS = [
  { icon: Heart, color: "#E86A6A" },
  { icon: Star, color: "#E8A93C" },
  { icon: Sun, color: "#F2B705" },
  { icon: Cloud, color: "#7FB3C7" },
  { icon: Coffee, color: "#8B5E3C" },
  { icon: BookOpen, color: "#6B8F71" },
  { icon: Backpack, color: "#D97757" },
  { icon: Apple, color: "#C1443C" },
  { icon: Bus, color: "#4F8FE8" },
  { icon: Smile, color: "#E8C93C" },
  { icon: Cake, color: "#D97DA6" },
  { icon: Music, color: "#9B8FC7" },
  { icon: Umbrella, color: "#4FB3A9" },
  { icon: Gift, color: "#E8748C" },
  { icon: Sparkles, color: "#C7A8E8" },
  { icon: Moon, color: "#6B7FA8" },
];

function fmtDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function fmtMonth(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
function prettyDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const emptyDay = () => ({
  journal: "",
  todos: [],
  steps: "",
  stickers: [],
  lunch: [],
  snacks: [],
});

const SECTION_TITLES = {
  journal: "Diary",
  todos: "To-Do",
  school: "School Food",
  expenses: "Expenses",
  habits: "Habits",
};

export default function App() {
  const [authed, setAuthed] = useState(isLoggedIn());
  if (!authed) return <LoginScreen onSuccess={() => setAuthed(true)} />;
  return <Diary onLogout={() => { logout(); setAuthed(false); }} />;
}

function LoginScreen({ onSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login(username.trim(), password);
      else await register(username.trim(), password);
      onSuccess();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#F1EFEA", display: "flex",
      alignItems: "center", justifyContent: "center", fontFamily: "'Poppins', sans-serif",
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Kalam:wght@700&family=Poppins:wght@400;600;700&display=swap');`}</style>
      <div style={{ width: 300, background: "#FDFCFA", borderRadius: 18, padding: 28, textAlign: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#4FB3A922", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
          <Lock size={24} color="#4FB3A9" />
        </div>
        <div className="diary-font" style={{ fontFamily: "'Kalam', cursive", fontSize: 22, color: "#3A3F4B", marginBottom: 4 }}>My Diary</div>
        <div style={{ fontSize: 12, color: "#8B8578", marginBottom: 18 }}>
          {mode === "login" ? "Log in to continue" : "Create your account"}
        </div>

        <div style={{ position: "relative", marginBottom: 10 }}>
          <User size={15} color="#B8B2A5" style={{ position: "absolute", left: 12, top: 13 }} />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            style={{ width: "100%", padding: "10px 12px 10px 34px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }}
            autoCapitalize="none"
            autoFocus
          />
        </div>
        <input
          type="password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Password"
          style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14, marginBottom: 12 }}
        />

        {error && <div style={{ color: "#E86A6A", fontSize: 12, marginBottom: 10 }}>{error}</div>}

        <button onClick={submit} disabled={busy} style={{
          width: "100%", padding: "11px 0", borderRadius: 10, border: "none",
          background: "#4FB3A9", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer",
        }}>
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>

        <button
          onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
          style={{ marginTop: 14, background: "none", border: "none", color: "#8B8578", fontSize: 12, cursor: "pointer" }}
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}

function Diary({ onLogout }) {
  const [view, setView] = useState("dashboard"); // dashboard | section | calendar | dayfull
  const [date, setDate] = useState(new Date());
  const dateStr = fmtDate(date);
  const monthStr = fmtMonth(date);

  const [day, setDay] = useState(emptyDay());
  const [expenses, setExpenses] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [tab, setTab] = useState("journal");
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved
  const skipSave = useRef(true);

  const [todoInput, setTodoInput] = useState("");
  const [lunchInput, setLunchInput] = useState("");
  const [snackInput, setSnackInput] = useState("");
  const [expItem, setExpItem] = useState("");
  const [expAmount, setExpAmount] = useState("");

  const goHome = () => setView("dashboard");

  const navigateFromDashboard = (cardKey) => {
    if (cardKey === "calendar") {
      setView("calendar");
    } else if (cardKey === "dayfull") {
      setDate(new Date());
      setView("dayfull");
    } else {
      setTab(cardKey);
      setView("section");
    }
  };

  // Load day data whenever the date changes (only matters while in "section" view)
  useEffect(() => {
    let cancelled = false;
    skipSave.current = true;
    setLoading(true);
    (async () => {
      try {
        const res = await storage.get(`diary:${dateStr}`);
        if (!cancelled) setDay(res ? { ...emptyDay(), ...JSON.parse(res.value) } : emptyDay());
      } catch {
        if (!cancelled) setDay(emptyDay());
      }
      try {
        const res = await storage.get(`expenses:${dateStr}`);
        if (!cancelled) setExpenses(res ? JSON.parse(res.value) : []);
      } catch {
        if (!cancelled) setExpenses([]);
      }
      if (!cancelled) {
        setLoading(false);
        setTimeout(() => { skipSave.current = false; }, 0);
      }
    })();
    return () => { cancelled = true; };
  }, [dateStr]);

  // Load monthly expense total
  const refreshMonthlyTotal = useCallback(async () => {
    try {
      const total = await storage.monthTotal(monthStr);
      setMonthlyTotal(total);
    } catch {
      setMonthlyTotal(0);
    }
  }, [monthStr]);

  useEffect(() => { refreshMonthlyTotal(); }, [refreshMonthlyTotal, expenses]);

  // Save day data (debounced)
  useEffect(() => {
    if (loading || skipSave.current) return;
    setSaveState("saving");
    const t = setTimeout(async () => {
      try {
        await storage.set(`diary:${dateStr}`, JSON.stringify(day));
        setSaveState("saved");
      } catch {
        setSaveState("idle");
      }
    }, 400);
    return () => clearTimeout(t);
  }, [day, dateStr, loading]);

  // Save expenses
  const saveExpenses = async (next) => {
    setExpenses(next);
    try {
      await storage.set(`expenses:${dateStr}`, JSON.stringify(next));
    } catch {}
  };

  const changeDate = (delta) => {
    const nd = new Date(date);
    nd.setDate(nd.getDate() + delta);
    setDate(nd);
  };

  const addSticker = (idx) => {
    const s = {
      id: uid(),
      idx,
      x: 10 + Math.random() * 70,
      y: 5 + Math.random() * 10,
      rot: Math.round(Math.random() * 30 - 15),
    };
    setDay((d) => ({ ...d, stickers: [...d.stickers, s] }));
  };
  const removeSticker = (id) => {
    setDay((d) => ({ ...d, stickers: d.stickers.filter((s) => s.id !== id) }));
  };

  const addTodo = () => {
    if (!todoInput.trim()) return;
    setDay((d) => ({ ...d, todos: [...d.todos, { id: uid(), text: todoInput.trim(), done: false }] }));
    setTodoInput("");
  };
  const toggleTodo = (id) => {
    setDay((d) => ({ ...d, todos: d.todos.map((t) => t.id === id ? { ...t, done: !t.done } : t) }));
  };
  const removeTodo = (id) => {
    setDay((d) => ({ ...d, todos: d.todos.filter((t) => t.id !== id) }));
  };

  const addChecklistItem = (key, val, setVal) => {
    if (!val.trim()) return;
    setDay((d) => ({ ...d, [key]: [...d[key], { id: uid(), text: val.trim(), done: false }] }));
    setVal("");
  };
  const toggleChecklistItem = (key, id) => {
    setDay((d) => ({ ...d, [key]: d[key].map((t) => t.id === id ? { ...t, done: !t.done } : t) }));
  };
  const removeChecklistItem = (key, id) => {
    setDay((d) => ({ ...d, [key]: d[key].filter((t) => t.id !== id) }));
  };

  const addExpense = () => {
    if (!expItem.trim() || !expAmount || isNaN(Number(expAmount))) return;
    const next = [...expenses, { id: uid(), item: expItem.trim(), amount: Number(expAmount) }];
    saveExpenses(next);
    setExpItem("");
    setExpAmount("");
  };
  const removeExpense = (id) => {
    saveExpenses(expenses.filter((e) => e.id !== id));
  };

  const dailyTotal = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const completedTodos = day.todos.filter((t) => t.done).length;

  const tabs = [
    { key: "journal", label: "Diary", icon: NotebookPen },
    { key: "todos", label: "To-Do", icon: ListTodo },
    { key: "school", label: "School", icon: School },
    { key: "expenses", label: "Money", icon: Wallet },
    { key: "habits", label: "Habits", icon: Sparkles },
  ];

  const wide = view === "calendar";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F1EFEA",
      fontFamily: "'Poppins', 'Segoe UI', sans-serif",
      display: "flex",
      justifyContent: "center",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Poppins:wght@400;500;600;700&display=swap');
        .diary-font { font-family: 'Kalam', cursive; }
        * { box-sizing: border-box; }
        input, textarea { font-family: 'Poppins', sans-serif; outline: none; }
        textarea::placeholder, input::placeholder { color: #B8B2A5; }
        .sticker-pop { animation: pop 0.25s ease; }
        @keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }
      `}</style>

      <div style={{ width: "100%", maxWidth: wide ? 640 : 480, minHeight: "100vh", background: "#FDFCFA", position: "relative", boxShadow: "0 0 30px rgba(0,0,0,0.06)", transition: "max-width 0.2s" }}>

        {/* Header — only shown once we've left the dashboard */}
        {view !== "dashboard" && (
          <div style={{ padding: "16px 18px 12px", borderBottom: "2px dashed #E4E0D6", position: "relative" }}>
            <button onClick={goHome} style={{
              position: "absolute", top: 14, left: 16, background: "#F1EFEA", border: "none",
              borderRadius: "50%", width: 34, height: 34, display: "flex", alignItems: "center",
              justifyContent: "center", cursor: "pointer",
            }} title="Back to dashboard">
              <LayoutGrid size={16} color="#6B7FA8" />
            </button>

            {view === "section" ? (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <button onClick={() => changeDate(-1)} style={navBtnStyle}><ChevronLeft size={18} color="#6B7FA8" /></button>
                  <div style={{ textAlign: "center", minWidth: 170 }}>
                    <div className="diary-font" style={{ fontSize: 18, color: "#3A3F4B", fontWeight: 700 }}>
                      {prettyDate(date)}
                    </div>
                    {dateStr === fmtDate(new Date()) && (
                      <div style={{ fontSize: 10, color: "#4FB3A9", fontWeight: 600, letterSpacing: 0.5 }}>TODAY</div>
                    )}
                  </div>
                  <button onClick={() => changeDate(1)} style={navBtnStyle}><ChevronRight size={18} color="#6B7FA8" /></button>
                </div>
                <div style={{ textAlign: "center", fontSize: 10, color: "#B8B2A5", marginTop: 3, height: 12 }}>
                  {saveState === "saving" ? "saving…" : saveState === "saved" ? "saved ✓" : ""}
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", fontSize: 16, fontWeight: 700, color: "#3A3F4B" }} className="diary-font">
                {view === "calendar" ? "Calendar" : "Today, Full View"}
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div style={{ padding: 18, paddingBottom: view === "section" ? 90 : 24, minHeight: 400 }}>
          {view === "dashboard" ? (
            <Dashboard username={getUsername()} onNavigate={navigateFromDashboard} onLogout={onLogout} />
          ) : view === "calendar" ? (
            <CalendarView
              onSelectDate={(d) => { setDate(d); setView("dayfull"); }}
            />
          ) : view === "dayfull" ? (
            <DayFullView
              date={date}
              onChangeDate={setDate}
              onEditSection={(sectionKey) => { setTab(sectionKey); setView("section"); }}
            />
          ) : loading ? (
            <div style={{ textAlign: "center", color: "#B8B2A5", padding: 40 }}>Loading…</div>
          ) : tab === "journal" ? (
            <>
              {/* Sticker tray */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#8B8578", marginBottom: 6, fontWeight: 600 }}>TAP TO STICK A STICKER 🎨</div>
                <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 }}>
                  {STICKER_ICONS.map(({ icon: Icon, color }, i) => (
                    <button key={i} onClick={() => addSticker(i)} style={{
                      flexShrink: 0, width: 40, height: 40, borderRadius: 12,
                      border: "none", background: color + "22", display: "flex",
                      alignItems: "center", justifyContent: "center", cursor: "pointer",
                    }}>
                      <Icon size={20} color={color} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Diary page with stuck stickers */}
              <div style={{
                position: "relative", background: "#FFFEFC", border: "1px solid #EDE9DD",
                borderRadius: 14, padding: "36px 14px 14px", minHeight: 60,
                backgroundImage: "repeating-linear-gradient(#FFFEFC 0px, #FFFEFC 27px, #EEEAE0 28px)",
              }}>
                {day.stickers.map((s) => {
                  const { icon: Icon, color } = STICKER_ICONS[s.idx];
                  return (
                    <div key={s.id} className="sticker-pop" onClick={() => removeSticker(s.id)}
                      title="Tap to remove"
                      style={{
                        position: "absolute", left: `${s.x}%`, top: s.y,
                        transform: `rotate(${s.rot}deg)`, cursor: "pointer",
                        filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.15))",
                      }}>
                      <Icon size={26} color={color} fill={color} fillOpacity={0.15} />
                    </div>
                  );
                })}
                <textarea
                  value={day.journal}
                  onChange={(e) => setDay((d) => ({ ...d, journal: e.target.value }))}
                  placeholder="Dear diary… what happened today?"
                  className="diary-font"
                  style={{
                    width: "100%", minHeight: 220, border: "none", background: "transparent",
                    resize: "vertical", fontSize: 17, lineHeight: "28px", color: "#3A3F4B",
                  }}
                />
              </div>

              {/* Steps */}
              <div style={{ marginTop: 14, background: "#F4F8F7", borderRadius: 14, padding: 14, display: "flex", alignItems: "center", gap: 10 }}>
                <Footprints size={22} color="#4FB3A9" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "#6B8F8A", fontWeight: 600 }}>STEPS TODAY</div>
                  <input
                    type="number" inputMode="numeric" value={day.steps}
                    onChange={(e) => setDay((d) => ({ ...d, steps: e.target.value }))}
                    placeholder="0"
                    style={{ border: "none", background: "transparent", fontSize: 20, fontWeight: 700, color: "#3A3F4B", width: "100%" }}
                  />
                </div>
              </div>
            </>
          ) : tab === "todos" ? (
            <>
              <div style={{ marginBottom: 12, fontSize: 13, color: "#8B8578" }}>
                {completedTodos} of {day.todos.length} done
              </div>
              <AddRow value={todoInput} setValue={setTodoInput} onAdd={addTodo} placeholder="Add a task or reminder…" />
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                {day.todos.length === 0 && <EmptyHint text="Nothing planned yet — add your first task above." />}
                {day.todos.map((t) => (
                  <ChecklistRow key={t.id} item={t} onToggle={() => toggleTodo(t.id)} onRemove={() => removeTodo(t.id)} accent="#4F8FE8" />
                ))}
              </div>
            </>
          ) : tab === "school" ? (
            <>
              <SectionLabel text="LUNCH BOX 🍱" />
              <AddRow value={lunchInput} setValue={setLunchInput} onAdd={() => addChecklistItem("lunch", lunchInput, setLunchInput)} placeholder="e.g. Chapati & curry" />
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
                {day.lunch.length === 0 && <EmptyHint text="No lunch items added yet." />}
                {day.lunch.map((t) => (
                  <ChecklistRow key={t.id} item={t} onToggle={() => toggleChecklistItem("lunch", t.id)} onRemove={() => removeChecklistItem("lunch", t.id)} accent="#D97757" />
                ))}
              </div>

              <SectionLabel text="SNACKS 🍎" />
              <AddRow value={snackInput} setValue={setSnackInput} onAdd={() => addChecklistItem("snacks", snackInput, setSnackInput)} placeholder="e.g. Apple slices" />
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {day.snacks.length === 0 && <EmptyHint text="No snack items added yet." />}
                {day.snacks.map((t) => (
                  <ChecklistRow key={t.id} item={t} onToggle={() => toggleChecklistItem("snacks", t.id)} onRemove={() => removeChecklistItem("snacks", t.id)} accent="#E8A93C" />
                ))}
              </div>
            </>
          ) : tab === "expenses" ? (
            <>
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <TotalCard label="TODAY" value={dailyTotal} color="#4FB3A9" />
                <TotalCard label={date.toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase()} value={monthlyTotal} color="#D97757" />
              </div>
              <SectionLabel text="ADD SCHOOL EXPENSE" />
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input value={expItem} onChange={(e) => setExpItem(e.target.value)} placeholder="What was it for?"
                  style={{ flex: 1.4, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }} />
                <input value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="₹" inputMode="decimal"
                  style={{ flex: 0.7, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }} />
                <button onClick={addExpense} style={{ ...addBtnStyle, flexShrink: 0 }}><Plus size={18} color="#fff" /></button>
              </div>
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                {expenses.length === 0 && <EmptyHint text="No expenses logged today." />}
                {expenses.map((e) => (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 12, padding: "10px 12px" }}>
                    <div style={{ flex: 1, fontSize: 14, color: "#3A3F4B" }}>{e.item}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#D97757", marginRight: 10 }}>₹{Number(e.amount).toFixed(0)}</div>
                    <button onClick={() => removeExpense(e.id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                      <Trash2 size={15} color="#C7A8A8" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : tab === "habits" ? (
            <Habits dateStr={dateStr} />
          ) : null}
        </div>

        {/* Bottom nav — only while inside a section (not on dashboard/calendar/full view) */}
        {view === "section" && (
          <div style={{
            position: "fixed", bottom: 0, width: "100%", maxWidth: 480, background: "#FDFCFA",
            borderTop: "1px solid #EDE9DD", display: "flex", padding: "8px 4px calc(8px + env(safe-area-inset-bottom))",
          }}>
            {tabs.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setTab(key)} style={{
                flex: 1, background: "none", border: "none", cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0",
              }}>
                <Icon size={20} color={tab === key ? "#4FB3A9" : "#B8B2A5"} />
                <span style={{ fontSize: 10, fontWeight: 600, color: tab === key ? "#4FB3A9" : "#B8B2A5" }}>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const navBtnStyle = {
  width: 30, height: 30, borderRadius: "50%", border: "none", background: "#F1EFEA",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
};
const addBtnStyle = {
  width: 40, height: 40, borderRadius: 10, border: "none", background: "#4FB3A9",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
};

function AddRow({ value, setValue, onAdd, placeholder }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input value={value} onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onAdd(); }}
        placeholder={placeholder}
        style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }} />
      <button onClick={onAdd} style={addBtnStyle}><Plus size={18} color="#fff" /></button>
    </div>
  );
}

function ChecklistRow({ item, onToggle, onRemove, accent }) {
  return (
    <div style={{ display: "flex", alignItems: "center", background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 12, padding: "10px 12px" }}>
      <button onClick={onToggle} style={{
        width: 22, height: 22, borderRadius: 6, border: `2px solid ${item.done ? accent : "#D6D0C2"}`,
        background: item.done ? accent : "transparent", display: "flex", alignItems: "center",
        justifyContent: "center", cursor: "pointer", flexShrink: 0, marginRight: 10,
      }}>
        {item.done && <Check size={14} color="#fff" />}
      </button>
      <div style={{ flex: 1, fontSize: 14, color: item.done ? "#B8B2A5" : "#3A3F4B", textDecoration: item.done ? "line-through" : "none" }}>
        {item.text}
      </div>
      <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer" }}>
        <Trash2 size={15} color="#C7A8A8" />
      </button>
    </div>
  );
}

function SectionLabel({ text }) {
  return <div style={{ fontSize: 12, color: "#8B8578", fontWeight: 700, letterSpacing: 0.5 }}>{text}</div>;
}
function EmptyHint({ text }) {
  return <div style={{ fontSize: 13, color: "#C4BFB2", fontStyle: "italic", padding: "8px 2px" }}>{text}</div>;
}
function TotalCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, background: color + "15", borderRadius: 14, padding: 14 }}>
      <div style={{ fontSize: 11, color, fontWeight: 700, letterSpacing: 0.5 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#3A3F4B", marginTop: 2 }}>₹{value.toFixed(0)}</div>
    </div>
  );
}
