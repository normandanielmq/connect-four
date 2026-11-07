import pytest
from fastapi.testclient import TestClient

from src.main import app

client = TestClient(app)

EMPTY = [[0] * 7 for _ in range(6)]


def with_cell(r: int, c: int, value) -> list:
    board = [row[:] for row in EMPTY]
    board[r][c] = value
    return board


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"board": EMPTY[:5]},
        {"board": EMPTY + [[0] * 7]},
        {"board": [[0] * 6] + EMPTY[1:]},
        {"board": [[0] * 8] + EMPTY[1:]},
        {"board": with_cell(5, 0, 3)},
        {"board": with_cell(5, 0, -1)},
        {"board": with_cell(5, 0, "1")},
        {"board": with_cell(5, 0, 1.0)},
        {"board": with_cell(5, 0, True)},
        {"board": with_cell(5, 0, None)},
    ],
)
def test_rejects_malformed_board(body) -> None:
    response = client.post("/evaluate_board_state", json=body)
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], list)


def test_floating_chip_is_impossible() -> None:
    response = client.post("/evaluate_board_state", json={"board": with_cell(0, 0, 1)})
    assert response.status_code == 200
    assert response.json() == {"status": "impossible", "reason": "Floating chip"}


def test_empty_board_in_progress() -> None:
    response = client.post("/evaluate_board_state", json={"board": EMPTY})
    assert response.json() == {"status": "in_progress", "next_player": 1}
