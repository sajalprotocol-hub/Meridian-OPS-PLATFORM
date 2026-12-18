# Meridian — Operations Intelligence

Meridian is a Business Operations & Intelligence console for monitoring workflow execution, SLA health, revenue signals, and incident response. It includes a public-facing landing page and a sample-data console with operational dashboards and workflows.

> **Preview status:** Console metrics and events are simulated. Workflow and incident actions are local demo interactions, not changes to a production operations system.

## Screenshots

<p align="center">
  <img src="docs/screenshots/landing.png" width="49%" alt="Meridian landing page with operations overview preview">
  <img src="docs/screenshots/dashboard.png" width="49%" alt="Meridian sample-data operations dashboard">
</p>
<p align="center">
  <img src="docs/screenshots/workflows.png" width="70%" alt="Meridian workflow queue with status filters and execution details">
</p>

## Narrated demo

[Watch or download the 70-second narrated product walkthrough](docs/meridian-demo.mp4) (1080p MP4). All console metrics shown are simulated sample data.

## Highlights

- Operations dashboard with revenue and throughput KPIs, SLA compliance, department health, charts, and telemetry.
- Workflow queue with search, status filters, sorting, and an execution detail drawer.
- Incident review actions, including acknowledge, resolve, and escalate.
- Analytics, teams, and settings views in a shared console shell.
- Command palette, environment and date-range controls, theme toggle, and responsive navigation.
- Demo preferences and workflow state persisted in browser local storage, with a reset action in Settings.

## Run locally

**Requirements:** Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **“explore the live sample-data console”** on the landing page to enter the demo.

## Routes

| Path | View |
| --- | --- |
| `/` | Landing page |
| `/dashboard` | Operations overview |
| `/workflows` | Workflow execution queue |
| `/incidents` | Incident list and response |
| `/teams` | Teams |
| `/analytics` | Performance analytics |
| `/settings` | Preferences and demo reset |

Console routes can be opened in demo mode from the landing page. For production hosting, configure the host to serve the SPA entry point for direct route loads and refreshes.

## Configuration

Create a `.env.local` file in the project root for optional Supabase authentication:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

The Supabase anon key is intended for client use, but it is **not** a substitute for database security; configure and verify Row Level Security policies before connecting real data.

The repository also contains a REST / Google Sheets-style adapter in `src/services/operationsApi.ts`. It can read:

```dotenv
VITE_OPERATIONS_API_URL=https://your-api.example.com/operations
# Or provide a Sheets-backed endpoint:
VITE_GOOGLE_SHEETS_URL=https://your-api.example.com/sheets
```

The adapter sends `collection`, `range`, and `environment` query parameters and expects a JSON response shaped like `{ "data": [...] }`. **The current console hook still loads generated mock data; these adapter settings do not switch the UI to live data.** Any `VITE_*` value is bundled into client-side code. Do not put privileged credentials or long-lived secrets in `VITE_OPERATIONS_API_TOKEN` or any other `VITE_*` variable.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Project structure

- `src/pages/` — landing page and route views.
- `src/components/` — shared console shell, charts, tables, telemetry, and detail drawer.
- `src/hooks/useOpsData.ts` — current mock-backed console state and local persistence.
- `src/services/operationsApi.ts` — typed operations repository and optional remote adapter.
- `src/auth/AuthContext.tsx` — demo session and optional Supabase auth state.

## Production readiness

This repository is currently a functional preview, not a production-connected operations platform. The dashboard is mock-backed, demo edits are stored in the browser, and client-side route guards are not an authorization boundary. Before using it with real operations data, connect and validate a trusted backend, enforce authorization and data policies server-side, validate persisted and remote data, and configure SPA hosting rewrites.
