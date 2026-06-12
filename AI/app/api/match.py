"""
Matching API endpoints — find nearest available partners.
"""

from fastapi import APIRouter
from ..models.schemas import MatchRequest, MatchResult
from ..services.matching_service import find_nearest_partners

router = APIRouter(prefix="/match", tags=["Matching"])


@router.post("/find-nearest", response_model=list[MatchResult])
async def find_nearest(body: MatchRequest):
    """
    Find the nearest available partners to a customer location.

    Uses progressive radius search: 3km → 5km → 10km → 20km.
    Returns partners sorted by distance (nearest first).
    """
    results = await find_nearest_partners(
        lat=body.latitude,
        lng=body.longitude,
        max_radius_km=body.max_radius_km or 20,
        limit=body.limit or 10,
    )
    return results
