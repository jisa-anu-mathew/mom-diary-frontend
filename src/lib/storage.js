// Talks to the Express + MongoDB Atlas backend instead of storing
// data only on this device. Login uses a username + password.

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";
const TOKEN_KEY = "mom-diary-token";
const USERNAME_KEY = "mom-diary-username";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function authFetch(path, opts = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
  if (res.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
  }
  return res;
}

async function authRequest(path, username, password) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USERNAME_KEY, data.username);
}

export async function login(username, password) {
  await authRequest("/api/login", username, password);
}

export async function register(username, password) {
  await authRequest("/api/register", username, password);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY) || "";
}

export function isLoggedIn() {
  return !!getToken();
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}

// Same get/set interface the app already uses, backed by the API now.
export const storage = {
  async get(key) {
    if (key.startsWith("diary:")) {
      const date = key.slice("diary:".length);
      const res = await authFetch(`/api/day/${date}`);
      if (!res.ok) return null;
      const data = await res.json();
      return { key, value: JSON.stringify(data.diary || {}) };
    }
    if (key.startsWith("expenses:")) {
      const date = key.slice("expenses:".length);
      const res = await authFetch(`/api/day/${date}`);
      if (!res.ok) return null;
      const data = await res.json();
      return { key, value: JSON.stringify(data.expenses || []) };
    }
    if (key.startsWith("habits:")) {
      const date = key.slice("habits:".length);
      const res = await authFetch(`/api/day/${date}`);
      if (!res.ok) return null;
      const data = await res.json();
      return { key, value: JSON.stringify(data.habits || {}) };
    }
    return null;
  },

  async set(key, value) {
    if (key.startsWith("diary:")) {
      const date = key.slice("diary:".length);
      await authFetch(`/api/day/${date}/diary`, { method: "PUT", body: value });
    } else if (key.startsWith("expenses:")) {
      const date = key.slice("expenses:".length);
      await authFetch(`/api/day/${date}/expenses`, { method: "PUT", body: value });
    } else if (key.startsWith("habits:")) {
      const date = key.slice("habits:".length);
      await authFetch(`/api/day/${date}/habits`, { method: "PUT", body: value });
    }
    return { key, value };
  },

  // Backend aggregates this directly rather than fetching every key.
  async monthTotal(month) {
    const res = await authFetch(`/api/expenses/month/${month}`);
    if (!res.ok) return 0;
    const data = await res.json();
    return data.total || 0;
  },

  // Habit definitions (shared list, e.g. "Drink water", "Walking")
  async getHabitDefs() {
    const res = await authFetch(`/api/habits/defs`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.habitDefs || [];
  },
  async saveHabitDefs(defs) {
    await authFetch(`/api/habits/defs`, { method: "PUT", body: JSON.stringify(defs) });
  },

  // Calendar month summary — lightweight, for showing dots on a calendar
  async getMonthSummary(month) {
    const res = await authFetch(`/api/days/month/${month}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.days || [];
  },
};
