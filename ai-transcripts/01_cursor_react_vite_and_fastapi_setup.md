# React Vite and FastAPI setup
_Exported on 11/7/2026 at 16:22:10 CST from Cursor (3.29.9)_

---

**User**

You are an expert AI system architect and senior full-stack developer. Your task is to generate the complete foundational file structure and boilerplate for a production-ready application featuring a **React (Vite)** frontend and a **Python (FastAPI)** backend, optimized for AI-assisted coding and agentic workflows using current best practices (progressive disclosure, modular skills, and machine-readable context rules).

Please create the complete directory tree and the full contents of the core configuration files outlined below.

---

## 1. Target Repository Architecture

Design the repository using the following exact layout:
```text
├── .agents/                    # Agent-specific configurations & guidelines
│   └── skills/                 # Progressive disclosure skills directory
│       ├── fastapi-backend/    # Skill: FastAPI architecture, async routes, Pydantic & pytest
│       │   └── SKILL.md
│       └── react-vite-frontend/# Skill: React components, hooks, Tailwind, Vite & Vitest
│           └── SKILL.md
├── .github/                    # CI/CD pipelines
│   └── workflows/
│       └── ci.yml
├── docs/                       # Human & Agent documentation repository
│   ├── architecture.md
│   └── api-spec.md
├── AGENTS.md                   # Root control file for coding agents
└── docker-compose.yml          # Local multi-container orchestration (FastAPI + Vite)

---

**Cursor**

I'll look at the existing repo first so the generated files match the actual project.

Baseline: the frontend test passes, and the backend `test_health` fails because `/health` returns `"ok!"`. Now I'm writing the files.

Now the two docs. The API spec describes the target contract, and the architecture doc lists where the current code doesn't match it yet.

Validating the compose file and the workflow YAML:

Both files parse. Next I'll bring the stack up to check it actually serves the app.

The stack works end to end: a request through the Vite proxy on :5173 reaches FastAPI. Shutting it down:

I've created all seven files from your layout, written for the actual Connect Four code. `docker compose up` works, but the new CI will fail until one existing bug is fixed: `/health` returns `"ok!"` and `test_main.py` expects `"ok"`, so `pytest` fails right now. Nothing is committed yet.

The tree:

```text
├── .agents/skills/
│   ├── fastapi-backend/SKILL.md
│   └── react-vite-frontend/SKILL.md
├── .github/workflows/ci.yml
├── docs/
│   ├── architecture.md
│   └── api-spec.md
├── AGENTS.md
└── docker-compose.yml
```

- **`AGENTS.md`** is short on purpose. It has a map of the repo, a table that says which skill to read for which folder, the run and test commands from your README, a definition of done, and the take-home rules. Those rules include the `stage2:` commit prefix (with a conventional type after it), no history rewrites, and never editing `ai-transcripts/`.
- **The two skills** have `name` and `description` frontmatter, so an agent only loads the one for the area it's changing. The backend skill covers keeping handlers thin with game logic separate, `def` versus `async def`, using Pydantic for 422 errors, and parametrized pytest boards. The frontend skill covers React 19, keeping the backend as the source of truth, a typed `Evaluation` union, accessibility, and testing with Vitest and a mocked `fetch`.
  - Tailwind is not installed; styling is plain CSS in `App.css`. The frontend skill says that, and explains how to adopt Tailwind v4 if you choose to, rather than pretending it's there.
- **`docs/api-spec.md`** defines the target contract for `/health` and `/evaluate_board_state`: every status, the reasons for `impossible`, the 422 errors, and a matching TypeScript type.
- **`docs/architecture.md`** covers how the system fits together, what happens on each move, and the board model. It ends with a **Known issues** table of bugs I found while reading the code.
- **`ci.yml`** runs `pytest` on Python 3.10 and 3.13. For the frontend it runs `npm ci`, `npm test`, and `npm run build` on Node 22, so type errors are caught too.
- **`docker-compose.yml`** runs both dev servers with live reload, using stock images, so no Dockerfiles are needed.
  - `vite.config.ts` sends API calls to `localhost:8080`. Changing that would break `tsc -b`, because `@types/node` isn't installed.
  - Instead, the frontend container shares the backend's network, so `localhost:8080` still reaches FastAPI and no app code changed.

I left the app code alone because this was a scaffolding request. The other issues in the Known issues table, apart from the health check, are:

- The floating-chip case returns `"imposible"` (misspelled), so that board never ends the game.
- `useEvaluateBoardState` sets `loading` to `false` at the start of a request, so "Checking board..." never shows and double clicks aren't blocked.
- `.error { color: "red" }` is invalid CSS because the value is quoted.

These would be good first fixes for Stage 2, each with a test written first, as the skills describe.

