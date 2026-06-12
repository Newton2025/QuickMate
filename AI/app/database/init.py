"""
Database initialization — creates all tables required by the AI service.
"""

from .connection import get_db

TABLES_SQL = """
CREATE TABLE IF NOT EXISTS partner_locations (
    partner_id   TEXT PRIMARY KEY,
    latitude     REAL NOT NULL,
    longitude    REAL NOT NULL,
    is_available INTEGER NOT NULL DEFAULT 1,
    last_updated DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customer_locations (
    customer_id  TEXT PRIMARY KEY,
    latitude     REAL NOT NULL,
    longitude    REAL NOT NULL,
    last_updated DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS dispatch_jobs (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id   TEXT NOT NULL UNIQUE,
    customer_id  TEXT NOT NULL,
    latitude     REAL NOT NULL,
    longitude    REAL NOT NULL,
    status       TEXT NOT NULL DEFAULT 'pending',
    created_at   DATETIME NOT NULL DEFAULT (datetime('now')),
    updated_at   DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS dispatch_assignments (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id       INTEGER NOT NULL REFERENCES dispatch_jobs(id),
    partner_id   TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'offered',
    rank_score   REAL DEFAULT 0,
    offered_at   DATETIME NOT NULL DEFAULT (datetime('now')),
    responded_at DATETIME,
    UNIQUE(job_id, partner_id)
);

CREATE TABLE IF NOT EXISTS partner_metrics (
    partner_id      TEXT PRIMARY KEY,
    acceptance_rate  REAL DEFAULT 0.5,
    completion_rate  REAL DEFAULT 0.5,
    avg_response_sec REAL DEFAULT 120,
    total_offered    INTEGER DEFAULT 0,
    total_accepted   INTEGER DEFAULT 0,
    total_completed  INTEGER DEFAULT 0,
    updated_at       DATETIME NOT NULL DEFAULT (datetime('now'))
);
"""


async def initialize_database():
    """Create all AI service tables if they don't exist."""
    db = await get_db()
    await db.executescript(TABLES_SQL)
    await db.commit()
    print("[AI DB] Tables initialized successfully.")
