# Entry point kept so `uvicorn main:app --port 8080` works from backend/.
from src.main import app

__all__ = ["app"]
