# Lumen — AI Usage Dashboard

Lumen is a polished, Linear-inspired SaaS dashboard concept for monitoring AI platform usage. It brings token consumption, estimated spend, request activity, model mix, billing, and workspace controls into one focused interface. The frontend was built with Cursor AI and refined through iterative bug fixes and feature work.

**Live demo:** [ai-dashboard-sage-kappa.vercel.app](https://ai-dashboard-sage-kappa.vercel.app/)

> **Project status:** Frontend prototype with illustrative sample data. It does not connect to an AI provider, billing system, or authentication service.

## Features

- **Overview:** At-a-glance token usage, estimated spend, request volume, period-over-period changes, and plan allowance.
- **Usage analytics:** Usage trends across selectable time ranges, model mix, request volume, and latency indicators.
- **Request activity:** Search and filter recent requests by status and model; sort by tokens, cost, or time.
- **Billing:** Current-period usage, payment method presentation, and invoice history.
- **Workspace settings:** Edit workspace defaults and configure spend threshold, rate-limit, and weekly digest alerts.
- **Profile drawer:** Edit basic profile details, with a confirmation step and restore path for the demo profile removal flow.
- **Comfortable navigation:** Collapsible sidebar, responsive mobile navigation, global search shortcut (`/`), and light/dark themes.
- **Polished interactions:** Responsive layouts, accessible controls, animated page transitions, and a custom usage chart.

## Tech stack

- **React 19** with **TypeScript 7**
- **Vite 8** for development and production builds
- **Tailwind CSS 4** for styling
- **Framer Motion 14** for transitions and drawer animation
- **Lucide React** for icons
- **Oxlint** for linting

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Vite prints the local preview URL in the terminal.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload. |
| `npm run build` | Type-check the application and create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. Run `npm run build` first. |
| `npm run lint` | Run Oxlint on the project. |

## Project structure

```text
src/
├── components/   # Shared layout, activity table, chart, and profile drawer
├── views/        # Overview, API usage, billing, and settings pages
├── assets/       # Local visual assets
├── data.ts       # Illustrative dashboard data and formatting helpers
├── App.tsx       # Page layout, navigation, theme, and profile state
└── index.css     # Tailwind entry point and theme tokens
```

## Demo behavior

Dashboard metrics and activity are local sample data. Search, filters, theme selection, settings, and profile editing demonstrate the interface in client-side state; changes are not saved to a backend or retained after a page reload. Profile removal is intentionally a reversible UI demonstration and does not erase account data.

## License

No license has been specified yet. Add a `LICENSE` file before reusing or redistributing this project under open-source terms.

