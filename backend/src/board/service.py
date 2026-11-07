from src.board.constants import COLUMNS, ROWS
from src.board.schemas import Draw, Impossible, InProgress, Won

# Directions: horizontal, vertical and both diagonals
DIRECTIONS = [(0, 1), (1, 0), (1, 1), (1, -1)]


def _has_floating_chip(board: list[list[int]]) -> bool:
    return any(
        board[r][c] != 0 and board[r + 1][c] == 0
        for r in range(ROWS - 1)
        for c in range(COLUMNS)
    )


def _winning_cells_by_player(
    board: list[list[int]],
) -> dict[int, set[tuple[int, int]]]:
    winning: dict[int, set[tuple[int, int]]] = {}
    for row_index in range(ROWS):
        for column_index in range(COLUMNS):
            player = board[row_index][column_index]
            if player == 0:
                continue
            for row_step, column_step in DIRECTIONS:
                cells = [
                    (row_index + k * row_step, column_index + k * column_step)
                    for k in range(4)
                ]
                if all(
                    0 <= r < ROWS and 0 <= c < COLUMNS and board[r][c] == player
                    for r, c in cells
                ):
                    winning.setdefault(player, set()).update(cells)
    return winning


def evaluate_board(board: list[list[int]]):
    if _has_floating_chip(board):
        return Impossible(reason="Floating chip")

    blue = sum(row.count(1) for row in board)
    red = sum(row.count(2) for row in board)
    if blue not in (red, red + 1):
        return Impossible(reason="Invalid turn counts")

    winning = _winning_cells_by_player(board)
    if len(winning) > 1:
        return Impossible(reason="Both players win")

    if winning:
        winner = next(iter(winning))
        if (winner == 1 and blue != red + 1) or (winner == 2 and blue != red):
            return Impossible(reason="Invalid winner turn count")
        return Won(winner=winner, winning_cells=sorted(winning[winner]))

    if blue + red == ROWS * COLUMNS:
        return Draw()

    return InProgress(next_player=1 if blue == red else 2)
