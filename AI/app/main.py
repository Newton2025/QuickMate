"""
QuickMate AI Service — FastAPI application entry point.

This microservice provides:
  - Real-time location tracking for partners and customers
  - Nearest partner matching using Haversine + spatial indexing
  - Smart Uber/Ola-style job dispatch with mutex-locked acceptance
  - AI-powered partner ranking with weighted scoring
  - WebSocket server for live updates
  - Route & ETA calculation via OSRM
"""

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from .database.init import initialize_database
from .database.connection import close_db
from .api.location import router as location_router
from .api.match import router as match_router
from .api.dispatch import router as dispatch_router
from .api.rank import router as rank_router
from .api.route import router as route_router
from .websocket.handlers import router as ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup
    await initialize_database()
    print("[AI Service] Started on port", os.getenv("AI_PORT", "8000"))
    yield
    # Shutdown
    await close_db()
    print("[AI Service] Shut down.")


app = FastAPI(
    title="QuickMate AI Service",
    description="Intelligent dispatch, location tracking, and partner matching engine",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(location_router)
app.include_router(match_router)
app.include_router(dispatch_router)
app.include_router(rank_router)
app.include_router(route_router)

# Mount WebSocket router
app.include_router(ws_router)


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    from .database.connection import get_db
    try:
        db = await get_db()
        cursor = await db.execute("SELECT 1 AS ok")
        row = await cursor.fetchone()
        db_status = "connected" if row else "error"
    except Exception:
        db_status = "error"

    return {
        "status": "ok",
        "service": "QuickMate AI Service",
        "database": db_status,
    }
