# TDB Prasadam Pre-order

A small prasadam (temple food offering) pre-order app for the Travancore Devaswom Board. A devotee picks a temple, adds prasadam items to a cart, fills an order form and places the order. Counter staff look up orders, filter them and cancel them. There is no backend: a typed in-memory mock API in `src/api/` behaves like a real network.

## Getting started

```bash
npm ci
npm run dev
```

Open the printed local URL. Run the tests and a production build with:

```bash
npm test
npm run build
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | Type-check with TypeScript (strict) |
| `npm test` | Run the Vitest test suite once |
| `npm run knip` | Report unused files, exports and dependencies |

## Project structure

```
src/
  main.tsx, App.tsx   app entry, providers, header, routes
  api/                typed in-memory mock API, seed data and config
  components/         shared UI: Button, Card, Skeleton, StatusMessage
  features/           one folder per feature (order, orders, ...)
  lib/format.ts       rupee and date formatters
  styles/             theme tokens and global styles (Tailwind CSS v4)
  test/setup.ts       test setup
```

## Mock API

`src/api/` exposes `getTemples()`, `getItems(templeId)`, `getCounters(templeId)`, `createOrder(request)`, `getOrders(query)` and `cancelOrder(orderId)`.

- Every call returns a Promise and waits a random 200-1000 ms.
- Every call fails at a configurable rate (default 10%) with an `ApiError`. Each resource has its own entry in `src/api/config.ts`, so one failure mode never affects another.
- To force failures in the browser, run `localStorage.setItem('mock:failureRate', '1')` in the dev tools console and reload; remove the key to go back to 10%.
- Tests run with no delay and no random failures; a test forces a failure with `setMockConfig('<resource>', { failureRate: 1 })`.
- Seed data (`src/api/data/seed.ts`): 2 temples with 9 items each (some inactive), 2-3 collection counters per temple, and 50 orders spread over the week before and after today. Data lives in memory and resets on reload.

## Features

### P1: Add temple items list with search
Pick a temple, see its active prasadam items with prices, search by name, with loading, no-match and error states.

### P2: Add cart and order form
Add items to a cart that survives a refresh, see the total in rupees, and fill a validated order form.

### P3: Place order with confirmation
Place the order once even on double click, keep everything on failure, and show a confirmation on success.

### P4: Add orders list for counter staff
List orders in pages, filter by collection date and status, search by phone, and cancel an order after confirming.

- `/orders` shows 10 orders per page with collection date, devotee name, items, total and status.
- Filters and page live in the URL (`date`, `status`, `phone`, `page`), so a refresh keeps them; any filter change goes back to page 1 and a page past the end moves to the last page.
- Phone search waits 300 ms after typing; the query key holds every filter, so an older response never replaces a newer one.
- Only confirmed orders can be cancelled, after an inline "Yes, cancel order" / "Keep order" step; the button shows "Cancelling..." and is disabled while the request runs, and a failure shows an error on that order.

### P5: Improve mobile layout and accessibility
Work at 360 px wide and with the keyboard alone, with labelled fields, announced errors and enough contrast.

## Libraries

| Library | Why |
|---|---|
| React, Vite, TypeScript | Required stack; fast dev server and strict types |
| Tailwind CSS v4 | Preferred by the brief; tokens in `src/styles/theme.css` |
| React Router | Two pages (`/` and `/orders`) and URL search params for state that survives a refresh |
| TanStack Query | Loading, error and retry state for the mock API; query keys stop late responses replacing newer ones |
| Vitest, Testing Library, user-event | Fast tests that use the app the way a user does |
| oxlint, knip | Linting and unused-code checks in CI |

## Trade-offs and next steps

- Data is in memory, so a page reload resets orders; a real API would replace `src/api/` behind the same function signatures.
- Errors are not retried silently (`retry: false`) so the user sees them quickly and can retry.
