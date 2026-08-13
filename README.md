# My Diary

A mobile-first family productivity app: daily journal, to-do list, school
lunch/snack checklists, a school expense tracker, and a daily habit tracker
(water intake, stretching, walking, etc). Multiple people can each create
their own account and keep their own separate data.

## Features

- **Dashboard** — a card menu (Diary, To-Do, School Food, Expenses, Habits,
  Calendar, Today's Full View) as the home screen after login
- **Diary** — a daily journal page with a colorful sticker tray you can tap
  to decorate each day's entry, plus a steps counter
- **To-Do** — daily tasks and reminders with checkboxes
- **School Food** — separate lunch and snack checklists per day
- **Expenses** — log school-related spending, see daily and monthly totals
- **Habits** — track daily habits; supports simple checkboxes (e.g.
  "Stretching") and quantity goals with a progress bar (e.g. "Drink water,
  goal 3L")
- **Calendar** — a full month view with colored dots showing which days have
  entries; tap any date to open a combined view of everything logged that day
- **Accounts** — username + password login, so each person's data is private
  to them; anyone can register a new account from the login screen

## Project structure

```
/               → this React (Vite) frontend
/backend        → separate Express + MongoDB Atlas API (its own repo/deploy)
```

The frontend talks to the backend entirely over HTTP — see `src/lib/storage.js`.

## Tech stack

- React 18 + Vite
- lucide-react for icons
- Plain CSS-in-JS (inline styles), no CSS framework
- Backend: Express, MongoDB Atlas via Mongoose, JWT auth (see `/backend/README.md`)

## Local development

```
npm install
cp .env.example .env
```
Edit `.env` and set `VITE_API_URL` to wherever your backend is running
(e.g. `http://localhost:4000` for local dev, or your live Render URL).

```
npm run dev
```
Opens at `http://localhost:5173` (or similar) — you'll need the backend
running too for anything to actually load or save.

## Deploying (AWS Amplify)

1. Push this repo to GitHub.
2. AWS Amplify console → **Host a web app** → connect this repo/branch.
3. Build settings: build command `npm run build`, output directory `dist`.
4. Add environment variable `VITE_API_URL` = your live backend URL.
5. Deploy. Amplify auto-rebuilds on every push to the connected branch.

## Related

See `/backend/README.md` for setting up MongoDB Atlas, running the backend,
and the account migration script.
