# Test coverage improvement plan
_Exported on 11/7/2026 at 17:17:05 CST from Cursor (3.29.9)_

---

**User**

Compare the existing code against both the frontend and backend test suites to measure current coverage. Add or update tests iteratively until coverage exceeds 80%. Include a report of what is covered and what is missing in the docs folder

---

**Cursor**

I'll start by reading the backend and frontend skill files, then look at the code and the existing tests.

Neither side has coverage tooling yet. I'll need `pytest-cov` and `@vitest/coverage-v8`. First I'll read the source and the existing tests.

I've read all the code. Next I'll install the coverage tools: `pytest-cov` for the backend and `@vitest/coverage-v8` for the frontend. Then I'll measure the baseline.

Vitest moved from 5.0.5 to 5.1.0 in the lockfile so it matches the coverage plugin. That stays inside the existing `^5.0.5` range. Next I'll add the coverage config and thresholds.

A single swap from the draw fixture doesn't produce a valid full-board win, so I'll search random full boards instead.

Everything passes on both sides, with no flakiness across three runs. Now I'll write the report. First I'll check `docs/architecture.md` so the report links to it instead of contradicting it.

CI exists, so I'll make it enforce the 80% threshold too.

Now the report.

Both suites were already above 80%, and they're now at 100% statement, branch, function and line coverage. I wrote the report to `docs/test-coverage.md`. `pytest`, `npm test` and `npm run build` all pass, and the frontend suite passed three runs in a row.

| Suite | Before | After |
|---|---|---|
| Backend | 29 tests; 100% lines and branches, but the root `main.py` file wasn't measured | 34 tests, 100% |
| Frontend | 18 tests; 88% statements, 88% branches, 91% lines | 35 tests, 100% |

Since the threshold was already met, I added tests for paths that never ran, plus a few behaviors the project skills say must be tested but weren't:

- **Backend:**
  - The root `main.py` file that `uvicorn main:app` loads.
  - The `won` and `draw` responses checked over HTTP, which confirms winning cells are sent to the browser as `[row, col]` pairs.
  - Red winning with the wrong chip counts. Coverage counted this line, but only the blue half of the check had ever run.
  - A full board where the last chip wins returns `won`, not `draw`.
- **Frontend:**
  - The reset button.
  - A full column is disabled while other columns stay playable.
  - A draw stops play.
  - Clicks are ignored after game over and on a full column.
  - The reduced-motion path.
  - An error response with a non-JSON body, and the fallback message when a request fails with something other than an `Error`.
  - Red chip labels.
  - The `main.tsx` entry point.

The report also lists what 100% coverage doesn't catch:
- There's no end-to-end test: every frontend test fakes the API.
- Nothing checks that the frontend `Evaluation` type still matches the backend. For example, the frontend accepts any string as `reason`, while the backend allows only four values.
- CSS, animation and keyboard play aren't tested.
- The backend doesn't notice when play continued after an earlier win, and no test covers that. This is a gap in the game rules rather than in the tests.

To keep coverage above 80% from now on:
- **New dependencies:**
  - `pytest-cov`, added to `backend/requirements.txt`.
  - `@vitest/coverage-v8`, added as a frontend dev dependency.
  - Installing the coverage plugin moved Vitest from 5.0.5 to 5.1.0 in the lockfile, still within the existing `^5.0.5` range.
- **Thresholds:** `backend/.coveragerc` and the `test.coverage` block in `frontend/vite.config.ts` fail the run below 80%. The frontend command is the new `npm run test:coverage`.
- **CI:** both test jobs now run with coverage, so the build fails if either side drops below 80%.
- **Docs:** I added the coverage commands to `AGENTS.md` and a pointer to the report in `docs/architecture.md`.

Nothing is committed yet. When you commit, the message needs the `stage2:` prefix, for example `stage2: test: add coverage tooling and close coverage gaps`. The change description should also say why the two new dependencies were added, as `AGENTS.md` requires.

---

**User**

commit

---

**Cursor**

I'll gather the git state and draft a `stage2:` commit that excludes the untracked transcript files.

Committed as `637cf67` — `stage2: test: enforce 80% coverage and close suite gaps`.

Left unstaged: the three untracked files under `ai-transcripts/` (those stay out of agent edits and weren't part of this work).

