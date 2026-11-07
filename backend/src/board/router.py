import logging

from fastapi import APIRouter

from src.board.schemas import BoardState, Evaluation
from src.board.service import evaluate_board

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/evaluate_board_state", response_model=Evaluation)
def evaluate(request: BoardState):
    result = evaluate_board(request.board)
    logger.debug("Evaluated board: %s", result.status)
    return result
