from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .auth import router as auth_router
from .sweets import router as sweets_router
from .core import settings
from .db import users_collection, sweets_collection
try:
    from .db import client as mongo_client  # type: ignore
except Exception:
    mongo_client = None
try:
    from pymongo.errors import ServerSelectionTimeoutError, AutoReconnect
except Exception:
    ServerSelectionTimeoutError = Exception  # type: ignore
    AutoReconnect = Exception  # type: ignore

app = FastAPI(title="Sweet Shop API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(sweets_router)

@app.exception_handler(ServerSelectionTimeoutError)
async def mongo_timeout_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=503, content={"detail": "Database connection failed. Please try again later."})

@app.exception_handler(AutoReconnect)
async def mongo_reconnect_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=503, content={"detail": "Database temporarily unavailable. Please retry."})

@app.get("/")
async def root():
    return {"message": "Sweet Shop API"}

@app.get("/api")
async def api_root():
    return {"message": "Sweet Shop API"}

@app.get("/api/health/db")
async def db_health():
    if settings.USE_IN_MEMORY_DB:
        return {"use_in_memory_db": True, "connected": True}
    try:
        if mongo_client is None:
            return {"use_in_memory_db": False, "connected": False, "error": "client unavailable"}
        await mongo_client.admin.command("ping")
        db_name = settings.DB_NAME
        try:
            default_db = mongo_client.get_default_database()
            if default_db:
                db_name = default_db.name
        except Exception:
            db_name = settings.DB_NAME
        return {"use_in_memory_db": False, "connected": True, "db_name": db_name}
    except Exception as e:
        return {"use_in_memory_db": False, "connected": False, "error": str(e)}

@app.get("/api/health/settings")
async def settings_health():
    return {
        "MONGO_URI": settings.MONGO_URI,
        "USE_IN_MEMORY_DB": settings.USE_IN_MEMORY_DB,
        "FORCE_IN_MEMORY_DB": settings.FORCE_IN_MEMORY_DB,
        "DB_NAME": settings.DB_NAME,
    }
