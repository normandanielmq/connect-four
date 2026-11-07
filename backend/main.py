import logging

from fastapi import FastAPI

from game import evaluate_board
from schemas import BoardState, Evaluation

logger = logging.getLogger(__name__)

app = FastAPI(title="Connect Four")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/evaluate_board_state", response_model=Evaluation)
def evaluate(request: BoardState):
    result = evaluate_board(request.board)
    logger.debug("Evaluated board: %s", result.status)
    return result
