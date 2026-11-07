# Implementation plan for known issues
_Exported on 11/7/2026 at 16:48:10 CST from Cursor (3.29.9)_

---

**User**

 @docs/architecture.md:46-59 

Create an implementation-ready plan for the known issues:

This is a planning and investigation task only. Do not modify code, create branches,  or perform any write operation unless explicitly authorized.

Ground the plan in evidence:

1. Fetch the known issue and read its description, acceptance criteria, comments, attachments, linked issues, priority, and reported environment.
2. Confirm the repository and current checkout that own the behavior.
3. Read the repository’s AGENTS.md and applicable project rules.
4. Trace the real behavior end to end where relevant:
   - User interface and feature gates
   - API/controller boundary
   - Services and domain policies
   - Events, queues, webhooks, caches, and external vendors
   - Infrastructure, deployment, and observability
5. Inspect existing helpers and established patterns before proposing new abstractions or dependencies.
6. Compare the ticket’s requested behavior with the current implementation and acceptance criteria. Challenge incorrect assumptions, unnecessary complexity, missing requirements, or changes that would break existing behavior.
7. Clearly distinguish:
   - Verified facts
   - Reasonable assumptions
   - Unknowns requiring evidence

For bugs, identify the likely root cause rather than planning around the reported symptom. Inspect all callers of the shared function or policy that likely owns the behavior.

Subagents:

- State whether subagents are needed and explain why.
- Do not create frontend, backend, database, or infrastructure agents automatically. Use the fewest agents necessary.
- The main orchestrator owns the complete code-path analysis, final decisions, and integrated plan.
- When independent external investigation is required—such as Google Cloud Logging, Langfuse, Sentry, Gleap, analytics, or a vendor API—spawn one bounded, read-only subagent per external dependency.
- Prefer `sonnet` with low reasoning for bounded evidence gathering. Use a stronger model only when the dependency requires substantial reasoning.
- Give every subagent:
  - The exact question it must answer
  - Relevant identifiers and time ranges
  - A read-only scope
  - The evidence it must return
- Do not allow multiple agents to make overlapping code changes.
- Verify important subagent conclusions before including them as facts.

Produce the plan with these sections:

1. Issue assessment
   - Concise problem statement
   - Expected behavior
   - Acceptance criteria
   - Missing or contradictory requirements
   - Whether the requested change is appropriate for the current architecture

2. Current behavior
   - Verified end-to-end code path
   - Relevant files, symbols, configuration, and persisted state
   - Root-cause hypothesis, supported by evidence
   - Remaining unknowns

3. Subagent topology
   - Whether subagents are needed
   - Model, responsibility, inputs, and expected output for each
   - Say “No subagents needed” when local investigation is sufficient

4. Evidence requests
   - External logs or traces required
   - Decision criteria for interpreting each result

5. Step-by-step implementation plan
   For every step include:
   - Objective
   - Exact files, components, or symbols involved
   - Specific change to make
   - Why that location owns the behavior
   - Dependencies or decision conditions
   - Verification for that step
   - Completion criteria

6. Validation
   - Smallest regression test that proves the fix
   - Relevant focused tests, type checks, linting, builds, or migration checks
   - Manual or production verification when necessary
   - Do not claim any check was executed during planning

7. Release considerations
   - Deployment ordering, migrations, feature flags, monitoring, and rollback only when relevant
   - Risks and preserved behavior
   - Explicitly excluded or follow-up work

The plan must be detailed enough that another LLM can implement it without rediscovering the architecture. Avoid speculative abstractions, unrelated refactors, and generic steps such as “update the backend” or “add tests.”

End by asking for approval before implementation.


---

**Cursor**

I'll read the repo rules, skills, docs, and the backend and frontend code directly. The repo is small, so I'm not using subagents.

`httpx` itself is not installed in the venv, only `httpx2`. Starlette's `TestClient` imports `httpx`, so I'm checking what `httpx2` actually is and whether the test module can even import.

**Two decisions before I finalize the plan**

> **If shape and value validation moves into the Pydantic model (known issue #3), the 422 for a wrong-size board changes. Today it is the string {"detail": "Board must be 6x7"}. Pydantic would return its default list: {"detail": [{"type": "too_short", "loc": ["body","board"], "msg": "List should have at least 6 items..."}]}. The api-spec example currently shows the string form. Which do you want?**
> - (Recommended) Use Pydantic Field constraints (min_length/max_length, ge/le) and accept the default list format. Update the 422 example in docs/api-spec.md; the frontend shows a generic message for list details. ✔
> - Keep the string detail "Board must be 6x7" by adding a custom RequestValidationError handler in main.py (more code, spec stays as written).

> **The frontend tests need click interactions. @testing-library/user-event is not installed (the skill says to add it if missing; AGENTS.md says to justify new dependencies). Which should the tests use?**
> - (Recommended) Add @testing-library/user-event as a devDependency, justified in the commit message. It is the skill's stated convention and gives realistic click sequencing. ✔
> - Use fireEvent from the already-installed @testing-library/react and add no dependency.

---

**User**

Implement the plan as specified, it is attached for your reference. Do NOT edit the plan file itself.

To-do's from the plan have already been created. Do not create them again. Mark them as in_progress as you work, starting with the first one. Don't stop until you have completed all the to-dos.

---

**Cursor**

Baseline differs from the plan in one way: the frontend build already fails on the `./App.css` import types. I'll fix that with a `vite-env.d.ts` in the frontend step. Now the backend.

My first draft of `test_game.py` has sloppy fixtures. I'm rewriting it with clean ones.

Two diagonal fixtures had invalid chip counts. I'm fixing them.

Backend passes. I'll commit it, then do the frontend.

Now the frontend tests, hook, and App.

Elements are leaking between tests because Testing Library's auto-cleanup needs globals. I'll register it in the setup file.

Now the docs.

All eight known issues are fixed and committed on `main` in two commits, and the "Known issues" section of `docs/architecture.md` now says "None known."

Backend `pytest` passes (29 tests). Frontend `npm test` passes (9 tests) and `npm run build` succeeds. I didn't run `docker compose up` or a manual browser check, and I didn't confirm each new test failed before its fix.

**Backend**
- `/health` returns `{"status": "ok"}`.
- A floating chip now returns `status: "impossible"` with `reason: "Floating chip"`; the old code returned `"imposible"` and lowercase `"floating chip"`.
- Board shape and cell values are checked by the Pydantic request model in `backend/schemas.py`. Debug `print` calls are removed.
- The board rules moved into `backend/game.py` with the logic unchanged. `backend/main.py` is now a thin handler with typed responses.
- `backend/test_game.py` covers all four win directions, corners, five-in-a-row, crossing lines, a draw, and each impossible reason.

**Frontend**
- Loading now turns on before a request, so "Checking board..." shows and repeat clicks are blocked.
- The `Evaluation` type matches the spec, so the misspelling can't come back.
- An `impossible` result ends the game and shows its reason.
- Errors show the server's `detail` text, a generic message for list-style details, or "Could not reach the server."
- Cells have `aria-label`s, status text is announced via `aria-live`, errors use `role="alert"`, and the invalid `.error` colour is fixed.

**Docs**
- The 422 example in `docs/api-spec.md` now shows FastAPI's list format, which you chose.
- `docs/architecture.md` describes where validation and the rules now live.

**Beyond the plan**
- The frontend build was already failing before I started, because `./App.css` had no type declarations. I added `frontend/src/vite-env.d.ts`.
- Test cleanup between tests wasn't registered, so I added it to `frontend/src/setupTests.ts`.
- I added `@testing-library/user-event` as a dev dependency, as you chose, for click tests.

**Not done**
- I didn't check whether the Python 3.10 CI job passes. `httpx2` and Starlette 1.10 both require Python 3.11 or newer, and there is no 3.10 interpreter here, so check CI after you push.
- I didn't add the README "Stage 2" section, `NEXT_STEPS.md`, or the `stage2-final` tag.

---

**User**

Refactor the backend folder to follow the recommended best practices and structure according to this reference https://github.com/zhanymkanov/fastapi-best-practices 

---

**Cursor**

Tests pass and the `main:app` import works. Next I'll update the skill and doc layout sections so they match the code.

I restructured `backend/` into the domain-based layout from that reference and committed it. All 29 `pytest` tests still pass, and `import main` still works. I didn't restart `uvicorn` or run the frontend against it.

```text
backend/
├── main.py            # shim: from src.main import app
├── pytest.ini         # pythonpath = ., testpaths = tests
├── src/
│   ├── main.py        # app, include_router, /health
│   └── board/
│       ├── router.py      # thin POST /evaluate_board_state
│       ├── schemas.py     # request/response models
│       ├── service.py     # pure rules (was game.py)
│       └── constants.py   # ROWS, COLUMNS, cell values
└── tests/
    ├── test_main.py
    └── board/test_service.py
```

- **Entry point:** I kept the root `main.py` shim so `uvicorn main:app --port 8080` and the Docker command still work, as AGENTS.md requires. CI's `pytest -q` also still works.
- **Absolute imports:** Imports are now `src.board...`, with `pytest.ini` putting `backend/` on the path.
- **Skill and architecture doc:** I updated the layout section in `.agents/skills/fastapi-backend/SKILL.md` and the references in `docs/architecture.md` to match.
- **Fetching the reference:** The GitHub page itself only returned metadata, so I read the README from raw GitHub.

I left out some parts of the reference on purpose, since this app has nothing for them to do:
- `config.py` and `BaseSettings`
- `database.py` and Alembic
- `dependencies.py`
- split `requirements/` files (CI reads the single `requirements.txt`)

---

**User**

refactor the frontend to follow best practices according to this structure https://dev.to/pramod_boda/recommended-folder-structure-for-react-2025-48mc 
make sure big components are splitted into multiple reusable components.

---

**Cursor**

Tests and build pass. I'll update the frontend skill's layout section, then commit.

I restructured the frontend into the feature-based layout from that article and committed it. `npm test` passes (14 tests) and `npm run build` succeeds. I haven't run it in the browser, and the original tests in `App.test.tsx` pass unchanged.

```text
src/
├── App.tsx                       # just renders the page
├── pages/Game/                   # GamePage.tsx + GamePage.css
├── components/common/Button/     # shared Button
└── features/game/
    ├── components/{Board,Cell,StatusBar}/   # each: .tsx, .css, index.ts
    ├── hooks/                    # useGame, useEvaluateBoardState
    ├── services/evaluateBoardService.ts
    ├── utils/                    # board.ts, status.ts (+ tests)
    ├── types.ts, constants.ts
    └── index.ts
```

- **Components:** The old 117-line `App.tsx` is now four small components:
  - `Board` renders the grid and decides which columns are full.
  - `Cell` renders one labelled, accessible button.
  - `StatusBar` renders the live turn message and the error alert.
  - `Button` is the shared button, also used for Reset.
- **Game flow:** `useGame` holds the board, the current player, and the drop and reset logic. `GamePage` only composes the components.
- **API call:** `evaluateBoardService.ts` is now the only place that calls the API, and it maps errors to readable messages. `useEvaluateBoardState` just manages the loading, error, and result state.
- **Pure helpers:** `utils/board.ts` and `utils/status.ts` hold the landing-row, full-column, and status-message logic, with new unit tests in `board.test.ts`.
- **Styles:** Styles are plain CSS files next to each component. I didn't use CSS modules, because the project's skill file says plain CSS.
- **Skill file:** I updated the layout section of `.agents/skills/react-vite-frontend/SKILL.md` to describe the new structure.
- **Left out:** I skipped the article's `routes/`, `store/`, `context/`, and `assets/` folders, since this app has one page and no global state.

