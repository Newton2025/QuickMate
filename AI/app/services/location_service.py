"""
Location service — CRUD operations for partner and customer locations.
"""

from datetime import datetime, timezone
from ..database.connection import get_db


async def upsert_partner_location(
    partner_id: str, latitude: float, longitude: float, is_available: bool | None = None
) -> dict:
    """Insert or update a partner's live location."""
    db = await get_db()
    now = datetime.now(timezone.utc).isoformat()

    existing = await db.execute(
        "SELECT partner_id FROM partner_locations WHERE partner_id = ?",
        (partner_id,),
    )
    row = await existing.fetchone()

    if row:
        if is_available is not None:
            await db.execute(
                """UPDATE partner_locations
                   SET latitude = ?, longitude = ?, is_available = ?, last_updated = ?
                   WHERE partner_id = ?""",
                (latitude, longitude, int(is_available), now, partner_id),
            )
        else:
            await db.execute(
                """UPDATE partner_locations
                   SET latitude = ?, longitude = ?, last_updated = ?
                   WHERE partner_id = ?""",
                (latitude, longitude, now, partner_id),
            )
    else:
        avail = int(is_available) if is_available is not None else 1
        await db.execute(
            """INSERT INTO partner_locations (partner_id, latitude, longitude, is_available, last_updated)
               VALUES (?, ?, ?, ?, ?)""",
            (partner_id, latitude, longitude, avail, now),
        )

    await db.commit()
    return {
        "id": partner_id,
        "latitude": latitude,
        "longitude": longitude,
        "is_available": is_available if is_available is not None else True,
        "last_updated": now,
    }


async def upsert_customer_location(
    customer_id: str, latitude: float, longitude: float
) -> dict:
    """Insert or update a customer's live location."""
    db = await get_db()
    now = datetime.now(timezone.utc).isoformat()

    existing = await db.execute(
        "SELECT customer_id FROM customer_locations WHERE customer_id = ?",
        (customer_id,),
    )
    row = await existing.fetchone()

    if row:
        await db.execute(
            """UPDATE customer_locations
               SET latitude = ?, longitude = ?, last_updated = ?
               WHERE customer_id = ?""",
            (latitude, longitude, now, customer_id),
        )
    else:
        await db.execute(
            """INSERT INTO customer_locations (customer_id, latitude, longitude, last_updated)
               VALUES (?, ?, ?, ?)""",
            (customer_id, latitude, longitude, now),
        )

    await db.commit()
    return {
        "id": customer_id,
        "latitude": latitude,
        "longitude": longitude,
        "last_updated": now,
    }


async def get_partner_location(partner_id: str) -> dict | None:
    """Get a partner's current location."""
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM partner_locations WHERE partner_id = ?",
        (partner_id,),
    )
    row = await cursor.fetchone()
    if not row:
        return None
    return {
        "id": row["partner_id"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "is_available": bool(row["is_available"]),
        "last_updated": row["last_updated"],
    }


async def get_customer_location(customer_id: str) -> dict | None:
    """Get a customer's current location."""
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM customer_locations WHERE customer_id = ?",
        (customer_id,),
    )
    row = await cursor.fetchone()
    if not row:
        return None
    return {
        "id": row["customer_id"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "last_updated": row["last_updated"],
    }


async def get_all_available_partners() -> list[dict]:
    """Get all partners that are currently available."""
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM partner_locations WHERE is_available = 1"
    )
    rows = await cursor.fetchall()
    return [
        {
            "partner_id": r["partner_id"],
            "latitude": r["latitude"],
            "longitude": r["longitude"],
            "is_available": True,
            "last_updated": r["last_updated"],
        }
        for r in rows
    ]
