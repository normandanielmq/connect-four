import pytest

from src.board.service import evaluate_board

EMPTY = "\n".join(["......."] * 6)


def board(text: str) -> list[list[int]]:
    mapping = {".": 0, "B": 1, "R": 2}
    rows = [[mapping[ch] for ch in line.strip()] for line in text.strip().splitlines()]
    assert len(rows) == 6 and all(len(r) == 7 for r in rows)
    return rows


def test_empty_board_blue_moves_first() -> None:
    assert evaluate_board(board(EMPTY)).model_dump() == {
        "status": "in_progress",
        "next_player": 1,
    }


def test_one_blue_chip_red_moves_next() -> None:
    text = ".......\n.......\n.......\n.......\n.......\nB......"
    assert evaluate_board(board(text)).next_player == 2


@pytest.mark.parametrize(
    "text,cells",
    [
        (  # horizontal
            ".......\n.......\n.......\n.......\nRRR....\nBBBB...",
            [(5, 0), (5, 1), (5, 2), (5, 3)],
        ),
        (  # horizontal in the bottom-right corner
            ".......\n.......\n.......\n.......\n....RRR\n...BBBB",
            [(5, 3), (5, 4), (5, 5), (5, 6)],
        ),
        (  # vertical
            ".......\n.......\nB......\nBR.....\nBR.....\nBR.....",
            [(2, 0), (3, 0), (4, 0), (5, 0)],
        ),
        (  # down-right diagonal
            ".......\n.......\nB......\nRB.....\nRRB....\nRBBB..R",
            [(2, 0), (3, 1), (4, 2), (5, 3)],
        ),
        (  # down-left diagonal
            ".......\n.......\n...B...\n..BR...\n.BRR...\nBBBR..R",
            [(2, 3), (3, 2), (4, 1), (5, 0)],
        ),
        (  # five in a row returns all five cells
            ".......\n.......\n.......\n.......\nRRR.R..\nBBBBB..",
            [(5, 0), (5, 1), (5, 2), (5, 3), (5, 4)],
        ),
        (  # two lines crossing return their union
            ".......\n.......\nB......\nBRRR...\nBRRR...\nBBBB...",
            [(2, 0), (3, 0), (4, 0), (5, 0), (5, 1), (5, 2), (5, 3)],
        ),
    ],
)
def test_blue_wins(text: str, cells: list[tuple[int, int]]) -> None:
    result = evaluate_board(board(text))
    assert result.status == "won"
    assert result.winner == 1
    assert result.winning_cells == cells


def test_red_wins_when_counts_equal() -> None:
    text = ".......\n.......\nR......\nRB.....\nRB.....\nRB..B.."
    result = evaluate_board(board(text))
    assert result.status == "won"
    assert result.winner == 2
    assert result.winning_cells == [(2, 0), (3, 0), (4, 0), (5, 0)]


def test_draw() -> None:
    text = "BBRBRBR\nRBRBRBR\nBRBRBRB\nBRBRBRB\nRBRBRBR\nRBRBRBR"
    assert evaluate_board(board(text)).status == "draw"


def test_win_on_a_full_board_is_not_a_draw() -> None:
    text = "BBBRBBB\nBRBBRRB\nRBRRBBR\nRRBBRRR\nBRBRBBB\nRRRRBRR"
    result = evaluate_board(board(text))
    assert result.status == "won"
    assert result.winner == 2
    assert result.winning_cells == [(5, 0), (5, 1), (5, 2), (5, 3)]


@pytest.mark.parametrize(
    "text,reason",
    [
        ("B......\n.......\n.......\n.......\n.......\n.......", "Floating chip"),
        (".......\n.......\n.......\n.......\n.......\nBB.....", "Invalid turn counts"),
        (".......\n.......\n.......\n.......\nRRRR...\nBBBB...", "Both players win"),
        (".......\n.......\n.......\n.......\nRRR....\nBBBBR..", "Invalid winner turn count"),
        (".......\n.......\nR......\nRB.....\nRB.....\nRBBB...", "Invalid winner turn count"),
    ],
)
def test_impossible(text: str, reason: str) -> None:
    result = evaluate_board(board(text))
    assert result.status == "impossible"
    assert result.reason == reason
