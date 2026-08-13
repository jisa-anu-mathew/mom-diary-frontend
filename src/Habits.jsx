import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, Check, Droplet, X } from "lucide-react";
import { storage } from "./lib/storage";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// Props: dateStr (e.g. "2026-08-08")
export default function Habits({ dateStr }) {
  const [defs, setDefs] = useState([]);
  const [entries, setEntries] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("check");
  const [newGoal, setNewGoal] = useState("");
  const [newUnit, setNewUnit] = useState("L");
  const skipSave = useRef(true);

  // Load habit definitions once, and this day's entries whenever the date changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const d = await storage.getHabitDefs();
      if (!cancelled) setDefs(d);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    skipSave.current = true;
    setLoading(true);
    (async () => {
      const res = await storage.get(`habits:${dateStr}`);
      if (!cancelled) {
        setEntries(res ? JSON.parse(res.value) : {});
        setLoading(false);
        setTimeout(() => { skipSave.current = false; }, 0);
      }
    })();
    return () => { cancelled = true; };
  }, [dateStr]);

  // Save entries (debounced) whenever they change
  useEffect(() => {
    if (loading || skipSave.current) return;
    const t = setTimeout(() => {
      storage.set(`habits:${dateStr}`, JSON.stringify(entries));
    }, 400);
    return () => clearTimeout(t);
  }, [entries, dateStr, loading]);

  const toggleCheck = (id) => {
    setEntries((e) => ({ ...e, [id]: !e[id] }));
  };
  const adjustQuantity = (id, delta, goal) => {
    setEntries((e) => {
      const current = Number(e[id]) || 0;
      const next = Math.max(0, Math.round((current + delta) * 100) / 100);
      return { ...e, [id]: next };
    });
  };

  const addHabit = async () => {
    if (!newName.trim()) return;
    const habit = newType === "quantity"
      ? { id: uid(), name: newName.trim(), type: "quantity", unit: newUnit.trim() || "L", goal: Number(newGoal) || 1 }
      : { id: uid(), name: newName.trim(), type: "check", unit: "", goal: null };
    const next = [...defs, habit];
    setDefs(next);
    await storage.saveHabitDefs(next);
    setNewName("");
    setNewGoal("");
    setNewUnit("L");
    setNewType("check");
    setShowAdd(false);
  };
  const removeHabit = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from your habit list? This deletes it for all days, not just today.`)) return;
    const next = defs.filter((h) => h.id !== id);
    setDefs(next);
    await storage.saveHabitDefs(next);
  };

  const doneCount = defs.filter((h) =>
    h.type === "quantity" ? (Number(entries[h.id]) || 0) >= (h.goal || 1) : !!entries[h.id]
  ).length;

  if (loading) return <div style={{ textAlign: "center", color: "#B8B2A5", padding: 40 }}>Loading…</div>;

  return (
    <div>
      <div style={{ fontSize: 13, color: "#8B8578", marginBottom: 12 }}>
        {doneCount} of {defs.length} habits done today
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {defs.map((h) =>
          h.type === "quantity" ? (
            <QuantityHabit
              key={h.id}
              habit={h}
              value={Number(entries[h.id]) || 0}
              onAdjust={(delta) => adjustQuantity(h.id, delta, h.goal)}
              onRemove={() => removeHabit(h.id, h.name)}
            />
          ) : (
            <CheckHabit
              key={h.id}
              habit={h}
              checked={!!entries[h.id]}
              onToggle={() => toggleCheck(h.id)}
              onRemove={() => removeHabit(h.id, h.name)}
            />
          )
        )}
      </div>

      {showAdd ? (
        <div style={{ marginTop: 14, background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 12, padding: 12 }}>
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Habit name…"
            style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14, marginBottom: 8 }}
          />
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <button onClick={() => setNewType("check")} style={typeToggleStyle(newType === "check")}>Simple checkbox</button>
            <button onClick={() => setNewType("quantity")} style={typeToggleStyle(newType === "quantity")}>Track a number</button>
          </div>
          {newType === "quantity" && (
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="Daily goal, e.g. 3"
                inputMode="decimal"
                style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }}
              />
              <input
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="Unit, e.g. L"
                style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E0D6", fontSize: 14 }}
              />
            </div>
          )}
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={addHabit} style={{ ...addBtnStyle, flex: 1, width: "auto" }}>Add habit</button>
            <button onClick={() => setShowAdd(false)} style={{ ...addBtnStyle, background: "#D6D0C2", flex: "0 0 auto" }}><X size={18} color="#fff" /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowAdd(true)} style={{
          marginTop: 14, width: "100%", padding: "10px 0", borderRadius: 10,
          border: "1px dashed #D6D0C2", background: "transparent", color: "#8B8578",
          fontSize: 13, cursor: "pointer",
        }}>
          + Add a new habit
        </button>
      )}
    </div>
  );
}

function CheckHabit({ habit, checked, onToggle, onRemove }) {
  return (
    <div style={{ display: "flex", alignItems: "center", background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 12, padding: "12px 12px" }}>
      <button onClick={onToggle} style={{
        width: 24, height: 24, borderRadius: 8, border: `2px solid ${checked ? "#4FB3A9" : "#D6D0C2"}`,
        background: checked ? "#4FB3A9" : "transparent", display: "flex", alignItems: "center",
        justifyContent: "center", cursor: "pointer", flexShrink: 0, marginRight: 12,
      }}>
        {checked && <Check size={15} color="#fff" />}
      </button>
      <div style={{ flex: 1, fontSize: 14, color: checked ? "#B8B2A5" : "#3A3F4B", textDecoration: checked ? "line-through" : "none" }}>
        {habit.name}
      </div>
      <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer" }}>
        <Trash2 size={15} color="#C7A8A8" />
      </button>
    </div>
  );
}

function QuantityHabit({ habit, value, onAdjust, onRemove }) {
  const goal = habit.goal || 1;
  const pct = Math.min(100, Math.round((value / goal) * 100));
  const reached = value >= goal;
  return (
    <div style={{ background: "#FBF9F5", border: "1px solid #EDE9DD", borderRadius: 12, padding: "12px 12px" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <Droplet size={16} color="#4F8FE8" style={{ marginRight: 8, flexShrink: 0 }} />
        <div style={{ flex: 1, fontSize: 14, color: "#3A3F4B", fontWeight: 500 }}>{habit.name}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: reached ? "#4FB3A9" : "#3A3F4B", marginRight: 10 }}>
          {value}{habit.unit} / {goal}{habit.unit}
        </div>
        <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <Trash2 size={15} color="#C7A8A8" />
        </button>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: "#EDE9DD", overflow: "hidden", marginBottom: 10 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: reached ? "#4FB3A9" : "#7FB3C7", transition: "width 0.2s" }} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onAdjust(-0.25)} style={stepBtnStyle}>−0.25{habit.unit}</button>
        <button onClick={() => onAdjust(0.25)} style={stepBtnStyle}>+0.25{habit.unit}</button>
        <button onClick={() => onAdjust(1)} style={stepBtnStyle}>+1{habit.unit}</button>
      </div>
    </div>
  );
}

const addBtnStyle = {
  width: 40, height: 40, borderRadius: 10, border: "none", background: "#4FB3A9",
  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
  color: "#fff", fontSize: 13, fontWeight: 600, padding: "0 12px",
};
const stepBtnStyle = {
  flex: 1, padding: "7px 0", borderRadius: 8, border: "1px solid #D6D0C2",
  background: "#fff", color: "#3A3F4B", fontSize: 12, fontWeight: 600, cursor: "pointer",
};
function typeToggleStyle(active) {
  return {
    flex: 1, padding: "8px 0", borderRadius: 8, border: active ? "1px solid #4FB3A9" : "1px solid #D6D0C2",
    background: active ? "#4FB3A922" : "#fff", color: active ? "#4FB3A9" : "#8B8578",
    fontSize: 12, fontWeight: 600, cursor: "pointer",
  };
}
