# AGENTS.md

Root instructions for coding agents working in this repository. Keep this file short; load
the detailed context below only when the task needs it.

## Project

Connect Four: one person plays both colors in the browser. The React frontend sends the full
board to the FastAPI backend after every move; the backend validates and evaluates it.

| Path | What it is |
|---|---|
| `backend/` | FastAPI app (`main.py`), pytest tests (`test_*.py`) |
| `frontend/` | React 19 + TypeScript + Vite app, Vitest + Testing Library tests |
| `docs/architecture.md` | System design, data flow, board model, known issues |
| `docs/api-spec.md` | HTTP contract for `/health` and `/evaluate_board_state` |
| `ai-transcripts/` | Exported AI session transcripts (Markdown, never edit) |

## Load a skill before editing

| Task touches | Read first |
|---|---|
| `backend/**` | `.agents/skills/fastapi-backend/SKILL.md` |
| `frontend/**` | `.agents/skills/react-vite-frontend/SKILL.md` |
| The request/response shape | `docs/api-spec.md`, then update both sides together |

## Commands

Run from the repo root. These are the commands graders use; keep them working.

```bash
# Backend (Python 3.10+)
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8080       # serve
pytest                             # test
pytest --cov                       # test + coverage, fails under 80%

# Frontend (Node 20+)
cd frontend && npm install
npm run dev                        # http://localhost:5173, proxies the API to :8080
npm test                           # Vitest
npm run test:coverage              # Vitest + coverage, fails under 80%
npm run build                      # type-check + production build

# Both, in containers
docker compose up
```

## Definition of done

1. `pytest` passes in `backend/` and `npm test` and `npm run build` pass in `frontend/`.
2. Behavior changes come with a test that fails before the change.
3. Any change to the API contract updates `docs/api-spec.md`, the backend, and the frontend
   `Evaluation` type in the same change.

## Hard rules

- Commit messages start with `stage2:` (required by the take-home). Use a conventional type after
  it, for example `stage2: fix(backend): return "impossible" consistently`.
- Never rewrite history before the `stage1-final` tag: no rebase, amend, or force-push.
- Never edit files in `ai-transcripts/`.
- Backend port is `8080`, frontend port is `5173`. The frontend calls the API with relative URLs
  (`fetch("/evaluate_board_state")`); do not add CORS or hardcode hosts.
- Board is 6 rows by 7 columns, row 0 is the top. Cells: `0` empty, `1` blue (moves first),
  `2` red.
- Do not add dependencies without saying why in the change description.
