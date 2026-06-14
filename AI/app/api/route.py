"""
Route API endpoints — distance, ETA, and route geometry via OSRM.
"""

from fastapi import APIRouter, Query
from ..services.route_service import get_route, get_eta

router = APIRouter(prefix="/route", tags=["Route"])


@router.get("")
async def calculate_route(
    from_lat: float = Query(..., ge=-90, le=90),
    from_lng: float = Query(..., ge=-180, le=180),
    to_lat: float = Query(..., ge=-90, le=90),
    to_lng: float = Query(..., ge=-180, le=180),
):
    """
    Calculate route between two points.

    Returns distance (km), duration (min), and polyline geometry for map rendering.
    Uses OSRM for real road-based routing with fallback to Haversine estimates.
    """
    result = await get_route(from_lat, from_lng, to_lat, to_lng)
    return result


@router.get("/eta")
async def calculate_eta(
    from_lat: float = Query(..., ge=-90, le=90),
    from_lng: float = Query(..., ge=-180, le=180),
    to_lat: float = Query(..., ge=-90, le=90),
    to_lng: float = Query(..., ge=-180, le=180),
):
    """Get just the ETA in minutes between two points."""
    eta = await get_eta(from_lat, from_lng, to_lat, to_lng)
    return {"eta_min": eta}
