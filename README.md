Live demo Link: https://crowd-management-lime.vercel.app/

# Crowd Management Dashboard — Kloudspot Frontend Assignment

A React + TypeScript dashboard for monitoring crowds at a site: live occupancy, footfall, dwell time,
demographics and individual entries, built from the provided Figma design and REST/Socket.IO APIs.

**Live demo:** _add Vercel URL here_ · **Test login:** use the credentials provided by Kloudspot.

## Features

- **Login** with JWT. The token is stored and attached to every request automatically; an expired session is handled in three places: the JWT `exp` is checked on start-up and before every request, the user is logged out automatically at expiry time, and any 401/403 from the API sends them to the login page with a "session expired" message.
- **Protected routes**: dashboard pages are only reachable after login.
- **Site selector** in the top bar (all sites from `GET /api/sites`); the choice is remembered.
- **Overview page**
  - Cards: Live Occupancy, Today's Footfall, Avg Dwell Time, each with **% change vs yesterday**
    (compared with yesterday *up to the same time of day*, so a half day isn't compared with a full day).
  - Overall Occupancy area chart with a **LIVE** marker.
  - Demographics donut (male/female split) and male/female line chart.
  - Date picker to view past days. Today's data is pushed, not polled: each `live_occupancy` Socket.IO event
    refreshes the analytics (at most once every 30 s); a 60 s timer is used only while the socket is disconnected.
- **Crowd Entries page**: table with Name, Sex, Entry, Exit and Dwell Time (as in the Figma), 12-hour times,
  dwell as `hh:mm`, numbered pagination (`< 1 2 3 … 14 >`). People still inside show `--`.
- **Live updates (Socket.IO)**: `alert` events show a red dot on the bell and are listed in the right-hand
  **Alerts** drawer (date/time, "Name Entered/Exited", zone, High/Medium/Low badge, new alerts highlighted),
  matching the Figma. No pop-ups, so the screen stays calm. `live_occupancy` events update the Live Occupancy card.
- **Timezone-correct**: every date range and time is calculated in the **site's own timezone**
  (e.g. "today" for Dubai Mall is Dubai midnight to midnight), including daylight-saving days.
- **Responsive** (sidebar collapses to icons on small screens) and **accessible** (labelled inputs,
  landmarks, aria-labels on icon buttons, `role="alert"` for errors, keyboard-friendly controls).
- Loading, error and empty states everywhere; code-split pages (lazy loading).

## Tech stack (and why)

| Tool | Why |
|---|---|
| React 19 + TypeScript | Component model + type safety for the API data |
| Vite | Fast dev server and build; a client-side dashboard doesn't need SSR |
| React Router | Routing, nested protected routes |
| Axios | One configured client with interceptors for auth and expired-session (401/403) handling |
| Tailwind CSS | Fast, consistent, responsive styling |
| Recharts | Declarative, responsive charts |
| socket.io-client | Real-time alerts and occupancy |
| Vitest + React Testing Library | Unit and component tests |
| ESLint | Code quality, React Hooks rules |

## Getting started

```bash
npm install
cp .env.example .env     # then check the values
npm run dev              # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests |

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | yes | Backend base URL, e.g. `https://hiring-dev.internal.kloudspot.com` |
| `VITE_SOCKET_URL` | no | Socket.IO server; defaults to `VITE_API_BASE_URL` |
| `VITE_USE_MOCK` | no | `true` = generate demo analytics locally (see note below). Default `false` |

## Project structure

```
src/
  api/          Axios client (interceptors), typed endpoint functions, demo-data generator
  components/   Layout, Sidebar, Topbar, AlertsPanel, StatCard, charts, DatePicker, Logo, ProtectedRoute
  context/      Auth, Site and Live (Socket.IO) providers
  hooks/        useAuth, useSite, useLive, useOverviewData
  pages/        Login, Overview, CrowdEntries
  types/        TypeScript interfaces matching the API responses
  utils/        Timezone/date helpers, formatting, error messages
```

## Architecture decisions

- **API layer**: components never build URLs. They call typed functions (`analyticsApi.footfall(...)`);
  a single Axios instance adds the `Bearer` token and handles expired sessions (401/403) globally.
- **State**: React Context + custom hooks for global state (auth, selected site, live socket data);
  local `useState` for page state. Redux would be more than this app needs.
- **Derived state**: e.g. the selected site object is derived from the stored id + site list (single source of truth).
- **Race conditions**: data hooks ignore responses that arrive after the user has switched site/date.
- **One socket connection** for the whole dashboard, opened after login and closed on logout.

## Notes about the staging environment

- During development the staging APIs returned **zero / empty analytics for every site and date**
  (including the example range in the Figma), and `/api/sim/start` returns **403** for the test account.
  The UI therefore shows clear empty states. For local demos only, `VITE_USE_MOCK=true` swaps in generated
  data with **the same shapes** as the real API; it is **off by default** and a banner shows when it is on.
- The Swagger schema for `entry-exit` records has no gender field. The table keeps the Figma's **Sex** column and
  shows the value when the backend sends `gender`/`sex`, otherwise `--`.
- Socket.IO payload formats aren't documented. `live_occupancy` was observed as
  `{ siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount, ts }`; incoming events are read
  defensively (other common field names are accepted too). In development (`npm run dev`) every socket
  event is logged with `console.debug` (enable "Verbose" in the browser console to see them).
- Entry-exit pagination assumes `pageNumber` starts at 1.

## Testing

`npm test` runs 23 tests:
- `utils/time.test.ts`: dwell formatting, % change (including divide-by-zero), timezone day ranges
  (Dubai, the Figma's UTC+9 example, a 23-hour daylight-saving day in Los Angeles),
  12-hour entry times, `hh:mm` dwell, pagination page list.
- `pages/Login.test.tsx`: disabled button until filled, 401 error message, show/hide password, session-expired message.
- `utils/token.test.ts`: reading the JWT expiry and detecting an expired token.
- `components/ProtectedRoute.test.tsx`: redirect without a token, access with a token.
- `components/AlertsPanel.test.tsx`: alert cards (name, zone, severity, site-timezone time), close with X / Escape.

## Possible improvements

Full Arabic/RTL translation behind the En/ع toggle (the toggle is in the UI, translations are not), end-to-end tests (Playwright),
charts for custom date ranges, and exporting entries to CSV.

## AI usage

Built with AI-assisted development (Claude) for scaffolding and code suggestions.
I reviewed, tested and understand all of the code.

Login background: the office image from the Figma file (`public/login-bg.png`); fallback is a free office photo from [Pexels](https://www.pexels.com/photo/spacious-modern-office-interior-with-open-cubicles-36631699/) (Pexels licence).

### Loading speed
- All Overview API calls run in parallel; the API host is preconnected in `index.html` (saves DNS/TLS time on the first call).
- The sites list and the last Overview data per site+date are cached for the browser tab, so revisiting a page or site shows numbers instantly while fresh data loads in the background.
- A skeleton (grey placeholder in the page's shape) is shown on the first load instead of a blank spinner.
