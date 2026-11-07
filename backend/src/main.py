from fastapi import FastAPI

from src.board.router import router as board_router

app = FastAPI(title="Connect Four")
app.include_router(board_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
