"""
SQLite async connection manager for the AI service.
Uses aiosqlite for non-blocking database operations.
"""

import os
import aiosqlite

_DB_PATH: str | None = None
_db: aiosqlite.Connection | None = None


def get_db_path() -> str:
    """Resolve the database path from environment or default."""
    global _DB_PATH
    if _DB_PATH is None:
        from dotenv import load_dotenv
        load_dotenv()
        _DB_PATH = os.getenv("AI_DATABASE_PATH", "./data/ai.db")
    return _DB_PATH


async def get_db() -> aiosqlite.Connection:
    """Get or create the singleton database connection."""
    global _db
    if _db is None:
        db_path = get_db_path()
        os.makedirs(os.path.dirname(os.path.abspath(db_path)), exist_ok=True)
        _db = await aiosqlite.connect(db_path)
        _db.row_factory = aiosqlite.Row
        await _db.execute("PRAGMA journal_mode = WAL")
        await _db.execute("PRAGMA foreign_keys = ON")
    return _db


async def close_db():
    """Close the database connection."""
    global _db
    if _db is not None:
        await _db.close()
        _db = None
