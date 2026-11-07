# Test coverage

Last measured: 2026-11-07. Both suites now report 100% statement, branch, function, and line
coverage. CI fails if either drops below 80%.

## How to measure

```bash
cd backend && pytest --cov            # pytest-cov, config in backend/.coveragerc
cd frontend && npm run test:coverage  # @vitest/coverage-v8, config in frontend/vite.config.ts
```

The frontend run also writes an HTML report to `frontend/coverage/index.html`. Run
`pytest --cov --cov-report=html` to get one for the backend in `backend/htmlcov/`. Both
directories are git-ignored.

What is measured:

- Backend: `src/` and the root `main.py` shim, with branch coverage.
- Frontend: every `src/**/*.{ts,tsx}` file except tests, `setupTests.ts`, and `vite-env.d.ts`.
  Type-only files (`types.ts`) and barrel `index.ts` files have no executable code. Vitest
  reports them as empty and skips them.

## Results

| Suite | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|
| Backend, before | 29 | 100% (77/77, shim not measured) | 100% (22/22) | n/a | 100% |
| Backend, after | 34 | 100% (79/79) | 100% (22/22) | n/a | 100% |
| Frontend, before | 18 | 88.3% (106/120) | 88.1% (59/67) | 90.9% (30/33) | 90.6% (96/106) |
| Frontend, after | 35 | 100% (120/120) | 100% (67/67) | 100% (33/33) | 100% (106/106) |

Both suites started above 80%. The new tests close the specific gaps below rather than chase
the number.

### Gaps found in the baseline and the tests that close them

Backend:

| Gap | Test |
|---|---|
| Root `main.py` shim (what `uvicorn main:app` loads) never imported | `test_main.py::test_root_shim_exposes_the_app` |
| `won` and `draw` responses never checked over HTTP, so tuple-to-list JSON serialization of `winning_cells` was untested | `test_win_serializes_winning_cells_as_pairs`, `test_full_board_is_draw` |
| Red winning with the wrong chip count. Branch coverage counted the line covered, but only the blue half of the condition ran | `test_impossible` (new red case) |
| A full board whose last chip wins must be `won`, not `draw` | `test_service.py::test_win_on_a_full_board_is_not_a_draw` |

Frontend:

| Gap (file, uncovered lines) | Test |
|---|---|
| Reset button and `resetGame` (`GamePage.tsx` 21, `useGame.ts` 47-54) | `GamePage.test.tsx` reset test; `useGame.test.ts` failed reset keeps the board |
| A full column is disabled in the UI (required by the frontend skill, not tested) | `GamePage.test.tsx` full column test |
| A draw stops play (required by the frontend skill, not tested) | `GamePage.test.tsx` draw test |
| `findDropRow` returns -1 and the game-over guard (`useGame.ts` 26, 28) | `useGame.test.ts`; the UI disables these cells, so only the hook can reach them |
| Reduced-motion path (`animation.ts` 8, `useGame.ts` 34) | `animation.test.ts`, `useGame.test.ts` |
| Error response with a non-JSON body (`evaluateBoardService.ts` 19) | `evaluateBoardService.test.ts` |
| Non-`Error` rejection message (`useEvaluateBoardState.ts` 20) | `useEvaluateBoardState.test.ts` |
| Red chip label and class (`Cell.tsx` 18) | `Cell.test.tsx` |
| App entry point (`main.tsx` 6) | `main.test.tsx` |

## What is covered

Backend (`backend/tests/`):

- Request validation (422): missing board, wrong row or column counts, out-of-range cells, and
  non-integer cells (strings, floats, booleans, `null`).
- Rules (200): floating chip, invalid turn counts, both players winning, a winner with the wrong
  chip count (both colors), wins in all four directions including corners, lines of five, two
  crossing lines, a red win, draw, a win on a full board, and whose turn is next.
- HTTP: `/health` and every `status` value of `/evaluate_board_state`.

Frontend (`frontend/src/**/*.test.ts(x)`):

- Pure helpers: board creation, landing row, full column, immutability, status messages,
  animation timing, and reduced motion.
- API service: the request shape and relative URL, plus all error paths (unreachable server,
  string `detail`, list `detail`, non-JSON body).
- Hooks: loading, error, and result state; game-over and full-column guards; reset; the status
  text held back during the drop animation.
- UI: accessible labels, the live region, the loading spinner and `aria-busy`, a win highlighting
  cells and stopping play, a draw and an impossible board stopping play, error alerts, reset,
  and full columns disabled.

## What is missing

100% coverage means every line and branch ran in some test. It does not mean every behavior is
checked. These gaps remain:

- **No end-to-end test.** Every frontend test mocks `fetch`. Nothing runs the React app against
  the real FastAPI server, so the Vite proxy, `docker-compose.yml`, and the real wire format are
  only checked manually.
- **No contract test.** Nothing automatically checks that the frontend `Evaluation` type matches
  the backend schemas. For example, the frontend types `reason` as `string`, while the backend
  limits it to four literals. Drift would only show up at runtime.
- **Visuals are not verified.** jsdom does not apply CSS. The tests check the drop-animation
  attributes and CSS variables but not the animation itself, colors, contrast, or layout.
- **Keyboard play is not tested.** Cells are native buttons, so keyboard play should work, but
  no test tabs through the board or presses Enter or Space.
- **OpenAPI and logging are not tested.** No test checks `/docs`, the generated schema, or the
  debug log in `router.py`.
- **Some impossible histories go undetected, and no test covers them.** The backend checks
  gravity, chip counts, and who made the last move, but not whether play continued after an
  earlier win. A board like that can still evaluate as `won`. This is a limit of the rules,
  not of the tests; changing it would be a behavior change that starts with a failing test.
