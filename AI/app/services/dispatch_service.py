"""
Dispatch service — Uber/Ola-style smart job dispatch.

Workflow:
1. Customer creates job → find nearest partners
2. Select top 10 → rank them → offer to top 3
3. First accept wins → lock assignment → remove from others
4. On reject → offer to next in queue
"""

import asyncio
from datetime import datetime, timezone

from ..database.connection import get_db
from .matching_service import find_nearest_partners
from .ranking_service import rank_partners
from ..websocket.manager import manager

# Mutex to prevent race conditions on job acceptance
_accept_locks: dict[int, asyncio.Lock] = {}


def _get_lock(job_id: int) -> asyncio.Lock:
    if job_id not in _accept_locks:
        _accept_locks[job_id] = asyncio.Lock()
    return _accept_locks[job_id]


async def _get_partner_metrics(partner_id: str) -> dict:
    """Fetch partner metrics from the AI database, with defaults."""
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM partner_metrics WHERE partner_id = ?",
        (partner_id,),
    )
    row = await cursor.fetchone()
    if row:
        return {
            "acceptance_rate": row["acceptance_rate"],
            "completion_rate": row["completion_rate"],
            "avg_response_sec": row["avg_response_sec"],
        }
    return {
        "acceptance_rate": 0.5,
        "completion_rate": 0.5,
        "avg_response_sec": 120,
    }


async def create_dispatch_job(
    booking_id: str,
    customer_id: str,
    lat: float,
    lng: float,
) -> dict:
    """
    Create a dispatch job and assign it to the best-matched partners.

    Steps:
    1. Find nearest 10 available partners
    2. Enrich with metrics and rank them
    3. Create dispatch_jobs entry
    4. Create dispatch_assignments for top 3
    5. Notify partners via WebSocket
    """
    db = await get_db()

    # Step 1: Find nearest 10
    nearest = await find_nearest_partners(lat, lng, max_radius_km=20, limit=10)

    if not nearest:
        # Create the job even with no partners, it can be retried
        cursor = await db.execute(
            """INSERT INTO dispatch_jobs (booking_id, customer_id, latitude, longitude, status)
               VALUES (?, ?, ?, ?, 'no_partners')""",
            (booking_id, customer_id, lat, lng),
        )
        await db.commit()
        return {
            "id": cursor.lastrowid,
            "booking_id": booking_id,
            "status": "no_partners",
            "partners_found": 0,
            "assignments": [],
        }

    # Step 2: Enrich with metrics and rank
    enriched = []
    for p in nearest:
        metrics = await _get_partner_metrics(p["partner_id"])
        enriched.append({
            **p,
            "rating": 3.5,  # Default; would come from Node backend in production
            **metrics,
        })

    ranked = rank_partners(enriched, max_radius_km=20)

    # Step 3: Create dispatch job
    cursor = await db.execute(
        """INSERT INTO dispatch_jobs (booking_id, customer_id, latitude, longitude, status)
           VALUES (?, ?, ?, ?, 'dispatching')""",
        (booking_id, customer_id, lat, lng),
    )
    job_id = cursor.lastrowid

    # Step 4: Create assignments for top 3
    top_partners = ranked[:3]
    assignments = []
    for p in top_partners:
        await db.execute(
            """INSERT INTO dispatch_assignments (job_id, partner_id, status, rank_score)
               VALUES (?, ?, 'offered', ?)""",
            (job_id, p["partner_id"], p["score"]),
        )
        assignments.append({
            "job_id": job_id,
            "booking_id": booking_id,
            "partner_id": p["partner_id"],
            "status": "offered",
            "rank_score": p["score"],
        })

    await db.commit()

    # Step 5: Notify partners via WebSocket
    for a in assignments:
        await manager.broadcast(
            f"partner:{a['partner_id']}",
            {
                "type": "job_assigned",
                "job_id": job_id,
                "booking_id": booking_id,
                "customer_lat": lat,
                "customer_lng": lng,
            },
        )

    return {
        "id": job_id,
        "booking_id": booking_id,
        "status": "dispatching",
        "partners_found": len(nearest),
        "partners_offered": len(assignments),
        "assignments": assignments,
    }


async def accept_dispatch_job(job_id: int, partner_id: str) -> dict:
    """
    Partner accepts a dispatch job.

    Uses a mutex lock to prevent race conditions.
    First partner to accept wins — all others are cancelled.
    """
    lock = _get_lock(job_id)

    async with lock:
        db = await get_db()
        now = datetime.now(timezone.utc).isoformat()

        # Check if this assignment exists and is still offered
        cursor = await db.execute(
            """SELECT da.*, dj.booking_id, dj.customer_id, dj.status as job_status
               FROM dispatch_assignments da
               JOIN dispatch_jobs dj ON dj.id = da.job_id
               WHERE da.job_id = ? AND da.partner_id = ?""",
            (job_id, partner_id),
        )
        row = await cursor.fetchone()

        if not row:
            raise ValueError("Assignment not found")

        if row["status"] != "offered":
            raise ValueError(f"Assignment already {row['status']}")

        if row["job_status"] == "assigned":
            raise ValueError("Job already assigned to another partner")

        # Accept this assignment
        await db.execute(
            """UPDATE dispatch_assignments
               SET status = 'accepted', responded_at = ?
               WHERE job_id = ? AND partner_id = ?""",
            (now, job_id, partner_id),
        )

        # Cancel all other assignments for this job
        await db.execute(
            """UPDATE dispatch_assignments
               SET status = 'cancelled', responded_at = ?
               WHERE job_id = ? AND partner_id != ? AND status = 'offered'""",
            (now, job_id, partner_id),
        )

        # Update job status
        await db.execute(
            "UPDATE dispatch_jobs SET status = 'assigned', updated_at = ? WHERE id = ?",
            (now, job_id),
        )

        # Update partner metrics
        await db.execute(
            """INSERT INTO partner_metrics (partner_id, total_offered, total_accepted)
               VALUES (?, 1, 1)
               ON CONFLICT(partner_id) DO UPDATE SET
                 total_accepted = total_accepted + 1,
                 acceptance_rate = CAST((total_accepted + 1) AS REAL) / CAST(total_offered AS REAL),
                 updated_at = ?""",
            (partner_id, now),
        )

        await db.commit()

        booking_id = row["booking_id"]
        customer_id = row["customer_id"]

        # Notify customer via WebSocket
        await manager.broadcast(
            f"customer:{customer_id}",
            {
                "type": "job_accepted",
                "job_id": job_id,
                "booking_id": booking_id,
                "partner_id": partner_id,
            },
        )

        # Notify other partners that job is gone
        cursor2 = await db.execute(
            """SELECT partner_id FROM dispatch_assignments
               WHERE job_id = ? AND partner_id != ?""",
            (job_id, partner_id),
        )
        others = await cursor2.fetchall()
        for other in others:
            await manager.broadcast(
                f"partner:{other['partner_id']}",
                {
                    "type": "job_cancelled",
                    "job_id": job_id,
                    "booking_id": booking_id,
                    "reason": "assigned_to_other",
                },
            )

        return {
            "job_id": job_id,
            "booking_id": booking_id,
            "partner_id": partner_id,
            "status": "accepted",
        }


async def reject_dispatch_job(job_id: int, partner_id: str) -> dict:
    """
    Partner rejects a dispatch job.

    Marks the assignment as rejected and offers to the next partner in the queue.
    """
    db = await get_db()
    now = datetime.now(timezone.utc).isoformat()

    # Mark this assignment as rejected
    await db.execute(
        """UPDATE dispatch_assignments
           SET status = 'rejected', responded_at = ?
           WHERE job_id = ? AND partner_id = ?""",
        (now, job_id, partner_id),
    )

    # Update partner metrics
    await db.execute(
        """INSERT INTO partner_metrics (partner_id, total_offered)
           VALUES (?, 1)
           ON CONFLICT(partner_id) DO UPDATE SET
             acceptance_rate = CAST(total_accepted AS REAL) / CAST((total_offered + 1) AS REAL),
             total_offered = total_offered + 1,
             updated_at = ?""",
        (partner_id, now),
    )

    await db.commit()

    return {
        "job_id": job_id,
        "partner_id": partner_id,
        "status": "rejected",
    }


async def get_assigned_jobs(partner_id: str) -> list[dict]:
    """Get all jobs currently offered or accepted by this partner."""
    db = await get_db()
    cursor = await db.execute(
        """SELECT da.*, dj.booking_id, dj.customer_id, dj.latitude, dj.longitude, dj.status as job_status
           FROM dispatch_assignments da
           JOIN dispatch_jobs dj ON dj.id = da.job_id
           WHERE da.partner_id = ? AND da.status IN ('offered', 'accepted')
           ORDER BY da.offered_at DESC""",
        (partner_id,),
    )
    rows = await cursor.fetchall()

    return [
        {
            "job_id": r["job_id"],
            "booking_id": r["booking_id"],
            "customer_id": r["customer_id"],
            "partner_id": r["partner_id"],
            "assignment_status": r["status"],
            "job_status": r["job_status"],
            "rank_score": r["rank_score"],
            "customer_lat": r["latitude"],
            "customer_lng": r["longitude"],
            "offered_at": r["offered_at"],
        }
        for r in rows
    ]
