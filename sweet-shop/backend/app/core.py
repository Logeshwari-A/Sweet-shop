from pydantic_settings import BaseSettings
import os
from pathlib import Path

class Settings(BaseSettings):
    MONGO_URI: str | None = None
    DB_NAME: str = "sweetshop"
    JWT_SECRET: str = "change-me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    ADMIN_SECRET: str = "admin-secret"
    USE_IN_MEMORY_DB: bool = True
    FORCE_IN_MEMORY_DB: bool = False

    class Config:
        env_file = ".env"

_here = Path(__file__).resolve().parent
_candidate_files = [
    _here / ".env",
    _here.parent / ".env",
]
_env_file = None
for _p in _candidate_files:
    if _p.exists():
        _env_file = str(_p)
        break

settings = Settings(_env_file=_env_file) if _env_file else Settings()

# Allow compatibility with MONGO_URL env var
if not settings.MONGO_URI:
    settings.MONGO_URI = os.getenv("MONGO_URL") or None

# Auto-select database backend
if settings.FORCE_IN_MEMORY_DB:
    settings.USE_IN_MEMORY_DB = True
elif settings.MONGO_URI:
    settings.USE_IN_MEMORY_DB = False
