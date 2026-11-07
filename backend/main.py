from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, StrictInt

app = FastAPI(title="Connect Four")

class BoardState(BaseModel):
    board: list[list[StrictInt]]



@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok!"}


# TODO: add POST /evaluate_board_state (see the README).
@app.post("/evaluate_board_state")
def evaluate(request: BoardState):
    board = request.board
    print("Received board:", board, flush=True)
    row_count = 6
    column_count = 7

    # Evaluate board size
    if len(board) != row_count or any(len(row) != column_count for row in board):
        raise HTTPException(422, "Board must be 6x7")

    if any(cell not in (0, 1, 2) for row in board for cell in row):
        raise HTTPException(422, "Cells must be 0, 1, or 2")
    
    floating = any(
        board[r][c] != 0 and board[r + 1][c] == 0
        for r in range(row_count - 1)
        for c in range(column_count)
    )
    print("Floating chip", floating, flush=True)
    if floating:
        return {"status": "imposible", "reason": "floating chip"}

    blue = sum(row.count(1) for row in board)
    red = sum(row.count(2) for row in board)
    print("Chip counts:", {"blue": blue, "red": red}, flush=True)

    if blue not in (red, red + 1):
        return {"status": "impossible", "reason": "Invalid turn counts"}
    
    # Directions: horizontal, vertical and both diagonals
    directions = [(0, 1), (1, 0), (1, 1), (1, -1)]
    winning_cells_by_player = {}

    for row_index in range(row_count):
        for column_index in range(column_count):
            player = board[row_index][column_index]
            if player == 0:
                continue;
            
            for row_step, column_step in directions:
                candidate_cells = [
                    (
                        row_index + offset * row_step,
                        column_index + offset * column_step
                    )
                    for offset in range(4)
                ]

                is_winning_line = all(
                    0 <= cell_row < row_count
                    and 0 <= cell_column < column_count
                    and board[cell_row][cell_column] == player
                    for cell_row, cell_column in candidate_cells
                )

                if is_winning_line:
                    winning_cells_by_player.setdefault(
                        player, set()
                    ).update(candidate_cells)
    
    print("Winning cells:", winning_cells_by_player, flush=True)

    if len(winning_cells_by_player) > 1:
        return {"status": "impossible", "reason": "Both players win"}
    
    if winning_cells_by_player:
        winner = next(iter(winning_cells_by_player))

        invalid_winner_turn = (
            winner == 1 and blue != red + 1
        ) or (
            winner == 2 and blue != red
        )
        if invalid_winner_turn:
            return {
                "status": "impossible",
                "reason": "Invalid winner turn count"
            }
        
        return {
            "status": "won",
            "winner": winner,
            "winning_cells": sorted(winning_cells_by_player[winner])
        }

    if blue + red == row_count * column_count:
        return {"status": "draw"}
    
    return {
        "status": "in_progress",
        "next_player": 1 if blue == red else 2,
    } 

