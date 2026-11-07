from typing import Annotated, Literal

from pydantic import BaseModel, Field

from src.board.constants import COLUMNS, ROWS

Cell = Annotated[int, Field(strict=True, ge=0, le=2)]
Row = Annotated[list[Cell], Field(min_length=COLUMNS, max_length=COLUMNS)]


class BoardState(BaseModel):
    board: Annotated[list[Row], Field(min_length=ROWS, max_length=ROWS)]


ImpossibleReason = Literal[
    "Floating chip",
    "Invalid turn counts",
    "Both players win",
    "Invalid winner turn count",
]


class InProgress(BaseModel):
    status: Literal["in_progress"] = "in_progress"
    next_player: Literal[1, 2]


class Won(BaseModel):
    status: Literal["won"] = "won"
    winner: Literal[1, 2]
    winning_cells: list[tuple[int, int]]


class Draw(BaseModel):
    status: Literal["draw"] = "draw"


class Impossible(BaseModel):
    status: Literal["impossible"] = "impossible"
    reason: ImpossibleReason


Evaluation = Annotated[
    InProgress | Won | Draw | Impossible, Field(discriminator="status")
]
