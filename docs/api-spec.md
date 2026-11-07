# API specification

Base URL in development: `http://localhost:8080`. The frontend reaches it through the Vite proxy
with relative URLs. Interactive docs: `http://localhost:8080/docs` (OpenAPI at `/openapi.json`).

This is the contract the code implements.

## `GET /health`

Liveness check.

**200**

```json
{ "status": "ok" }
```

## `POST /evaluate_board_state`

Evaluates a Connect Four board.

### Request

```json
{
  "board": [
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 2, 0, 0],
    [0, 0, 0, 2, 1, 1, 0],
    [0, 0, 0, 1, 1, 2, 0]
  ]
}
```

| Field | Type | Rules |
|---|---|---|
| `board` | `int[6][7]` | Exactly 6 rows of 7 integers. `board[0]` is the top row. |
| cell | `0 \| 1 \| 2` | `0` empty, `1` blue (player 1, moves first), `2` red (player 2). Strict integers: `"1"`, `1.0` and `true` are rejected. |

### Responses

All `200` responses have a `status` field that tells the client which other fields are present.

**In progress**

```json
{ "status": "in_progress", "next_player": 2 }
```

**Won.** `winning_cells` lists every `[row, column]` in a winning line, sorted.

```json
{
  "status": "won",
  "winner": 1,
  "winning_cells": [[2, 0], [3, 1], [4, 2], [5, 3]]
}
```

**Draw.** The board is full and no one has won.

```json
{ "status": "draw" }
```

**Impossible.** The board is well formed but cannot occur in a legal game.

```json
{ "status": "impossible", "reason": "Floating chip" }
```

| `reason` | Condition |
|---|---|
| `Floating chip` | A chip has an empty cell directly below it. |
| `Invalid turn counts` | Blue count is neither equal to red nor red + 1. |
| `Both players win` | Both colors have four in a row. |
| `Invalid winner turn count` | The winner did not make the last move (blue wins need blue = red + 1; red wins need blue = red). |

**422 Unprocessable Entity.** The body is malformed: missing `board`, wrong dimensions,
non-integer cells, or values outside `0..2`.

```json
{
  "detail": [
    {
      "type": "too_short",
      "loc": ["body", "board"],
      "msg": "List should have at least 6 items after validation, not 5"
    }
  ]
}
```

Validation errors use FastAPI's default list format. Clients should display
`detail` as text when it is a string and fall back to a generic message otherwise.

### TypeScript type

```ts
type Evaluation =
  | { status: "in_progress"; next_player: 1 | 2 }
  | { status: "won"; winner: 1 | 2; winning_cells: [number, number][] }
  | { status: "draw" }
  | { status: "impossible"; reason: string };
```
