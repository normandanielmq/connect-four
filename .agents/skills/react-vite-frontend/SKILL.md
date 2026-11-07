---
name: react-vite-frontend
description: Conventions for the Connect Four React + Vite frontend in frontend/. Use when changing components, hooks, styling, the Vite config, or Vitest tests.
---

# React + Vite frontend

## Stack

React 19, TypeScript (`strict`), Vite, Vitest with jsdom and Testing Library
(`@testing-library/jest-dom` matchers, loaded in `src/setupTests.ts`).

## Layout

```text
frontend/src/
├── App.tsx                        # Composition and game flow
├── components/                    # Presentational pieces (Board, Cell, StatusBar)
├── hooks/useEvaluateBoardState.ts # The only place that calls the API
├── game/                          # Pure helpers (createBoard, dropRow); no React
└── *.test.tsx                     # Tests next to the code they cover
```

## Components and hooks

- Function components only. Keep game rules (landing row, full column) in pure functions so
  they can be tested without rendering.
- The backend is the source of truth for turn, winner, draw, and impossible states. Don't
  duplicate those rules in the UI.
- The API types (`Evaluation`) must match `docs/api-spec.md` exactly. Use a discriminated union
  on `status` instead of optional fields with non-null assertions (`result.winner!`).
- Set `loading` to `true` before a request and back to `false` in `finally`.
- Use relative URLs (`/evaluate_board_state`). The Vite dev server proxies them to `:8080`; to
  add a route, add it to `server.proxy` in `vite.config.ts`.

## Accessibility

Board cells are `<button>`s. Give each one an `aria-label` (for example
`"Column 3, row 6, empty"`), and show turn and result text in an `aria-live="polite"` region.
Tests should query by role and name, not by class.

## Styling

Styles are plain CSS in `App.css`. Tailwind is not installed. If you adopt it, use Tailwind v4
with the `@tailwindcss/vite` plugin and migrate a whole component at a time; don't mix both
systems in one component. Keep colors as CSS custom properties so the blue and red player
colors are defined once.

## Tests

```bash
cd frontend && npm test        # vitest run
npm run build                  # tsc -b catches type errors that Vitest does not
```

- Mock `fetch` with `vi.spyOn(globalThis, "fetch")` and return `new Response(JSON.stringify(...))`.
- Use `@testing-library/user-event` for clicks (add it as a dev dependency if missing) and
  `findBy*` for UI that appears after async work.
- Cover: chip lands in the lowest slot, full column disabled, winner highlighted, play stops
  after win or draw, and the backend error is shown.
