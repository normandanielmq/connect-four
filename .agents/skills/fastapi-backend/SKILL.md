---
name: fastapi-backend
description: Conventions for the Connect Four FastAPI backend in backend/. Use when adding or changing routes, Pydantic models, board-evaluation logic, or pytest tests.
---

# FastAPI backend

## Layout

Today everything is in `backend/main.py`. When it grows, split it like this and keep the
`main:app` import path, because graders run `uvicorn main:app --port 8080`:

```text
backend/
├── main.py          # FastAPI app and route handlers only (thin)
├── game.py          # Pure board logic: no FastAPI imports, no I/O
├── schemas.py       # Pydantic request/response models
├── test_game.py     # Unit tests for game.py
└── test_main.py     # HTTP tests through TestClient
```

Route handlers parse input, call a pure function, and map the result to a response. Board rules
belong in `game.py` so they can be tested without HTTP.

## Routes

- Use `def` for CPU-only handlers like board evaluation. Use `async def` only when the handler
  awaits real I/O; blocking work inside `async def` stalls the event loop.
- Declare a response model (`response_model=` or a return annotation) so `/docs` and the
  OpenAPI schema stay accurate.
- Use `logging`, not `print`.

## Validation

- Shape and type errors are the request model's job: `StrictInt` cells, and 6x7 length checks
  via `Field(min_length=..., max_length=...)` or a `field_validator`. Pydantic then returns
  FastAPI's standard `422`.
- A well-formed board that cannot happen in a real game (floating chip, wrong chip counts, both
  players winning) is a valid request: return `200` with `status: "impossible"` and a
  `reason`. See `docs/api-spec.md`.
- Use literal types for status values (`Literal["in_progress", "won", "draw", "impossible"]`) so
  typos like `"imposible"` fail type checking instead of reaching the client.

## Board model

- `board[row][col]`, `row 0` is the top and `row 5` is the bottom (where chips land).
- `blue = count(1)`, `red = count(2)`. Legal counts: `blue == red` (blue to move) or
  `blue == red + 1` (red to move).
- A winner must have made the last move: blue wins require `blue == red + 1`; red wins require
  `blue == red`.
- Lines of 5+ are wins. Return every winning cell, including two lines crossing at the last chip.

## Tests

```bash
cd backend && source .venv/bin/activate && pytest
```

- Use `fastapi.testclient.TestClient` for HTTP tests.
- Build boards from readable string fixtures (for example `".......\n...B..."`) through a
  small helper, rather than nested literal lists.
- Use `@pytest.mark.parametrize` across directions (horizontal, vertical, both diagonals) and
  edges (corners, top row, full board).
- Every bug fix starts with a failing test.
