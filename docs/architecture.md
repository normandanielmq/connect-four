# Architecture

## Overview

```text
Browser ── http://localhost:5173 ──▶ Vite dev server (React app)
                                        │  proxy: /evaluate_board_state
                                        ▼
                                     FastAPI (uvicorn) :8080
```

- **Frontend (`frontend/`)** holds the only game state: the board and the current player. It
  works out where a dropped chip lands, then sends the whole board to the backend.
- **Backend (`backend/`)** is stateless. Each request carries the full board, and the response
  decides the turn, win, draw, or impossible state. There is no database and no session.

Because the backend is stateless, any board can be evaluated in isolation. That makes it easy to
test and lets graders call it directly.

## Move lifecycle

1. The player clicks a cell. The frontend finds the lowest empty row in that column.
2. It builds the next board and `POST`s it to `/evaluate_board_state`.
3. If the request succeeds, the frontend commits the new board and updates the turn and result
   from the response. If it fails, the board is not changed and the error is shown.
4. When `status` is `won`, `draw`, or `impossible`, the board stops accepting moves until reset.

## Board model

- 6 rows by 7 columns, `board[row][col]`, row 0 at the top.
- `0` empty, `1` blue (always moves first), `2` red.
- Shape and value validation (422) happens in the request model, `src/board/schemas.py`. The
  rules live in `src/board/service.py`, in this order: gravity (floating chips),
  chip counts, win detection in four directions, winner and turn consistency, draw, and
  in progress.

## Repository conventions

- `AGENTS.md` is the entry point for coding agents. Detailed guidance lives in
  `.agents/skills/*/SKILL.md` and is loaded only for the area being changed.
- `docs/api-spec.md` is the source of truth for the HTTP contract.
- CI (`.github/workflows/ci.yml`) runs backend tests on Python 3.10 and 3.13 and the frontend
  tests and type-checked build on Node 22. Both test jobs fail below 80% coverage; see
  `docs/test-coverage.md`.
- `docker-compose.yml` runs both dev servers with live reload. The frontend container shares the
  backend's network namespace so the existing `localhost:8080` proxy target works unchanged.

## Known issues

None known.
