"""
Route service — calculates routes and ETAs using the OSRM public API.
"""

import os
import time
import httpx
from typing import Optional


_OSRM_BASE = os.getenv("OSRM_BASE_URL", "https://router.project-osrm.org")

# Simple in-memory cache: key → (timestamp, data)
_route_cache: dict[str, tuple[float, dict]] = {}
_CACHE_TTL = 30  # seconds


def _cache_key(from_lat: float, from_lng: float, to_lat: float, to_lng: float) -> str:
    """Create a cache key from coordinates (rounded to 4 decimal places)."""
    return f"{from_lat:.4f},{from_lng:.4f}:{to_lat:.4f},{to_lng:.4f}"


async def get_route(
    from_lat: float,
    from_lng: float,
    to_lat: float,
    to_lng: float,
) -> dict:
    """
    Get route, distance, and ETA between two points using OSRM.

    Returns:
        {
            "distance_km": float,
            "duration_min": float,
            "geometry": [[lat, lng], ...]  # polyline coordinates
        }
    """
    key = _cache_key(from_lat, from_lng, to_lat, to_lng)

    # Check cache
    if key in _route_cache:
        ts, data = _route_cache[key]
        if time.time() - ts < _CACHE_TTL:
            return data

    try:
        # OSRM expects lng,lat order
        url = (
            f"{_OSRM_BASE}/route/v1/driving/"
            f"{from_lng},{from_lat};{to_lng},{to_lat}"
            f"?overview=full&geometries=geojson&steps=false"
        )

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            data = resp.json()

        if data.get("code") != "Ok" or not data.get("routes"):
            return _fallback_route(from_lat, from_lng, to_lat, to_lng)

        route = data["routes"][0]
        distance_km = round(route["distance"] / 1000, 2)
        duration_min = round(route["duration"] / 60, 1)

        # Convert GeoJSON [lng, lat] to [lat, lng] for Leaflet
        coords = route["geometry"]["coordinates"]
        geometry = [[c[1], c[0]] for c in coords]

        result = {
            "distance_km": distance_km,
            "duration_min": duration_min,
            "geometry": geometry,
        }

        # Cache the result
        _route_cache[key] = (time.time(), result)

        return result

    except Exception:
        return _fallback_route(from_lat, from_lng, to_lat, to_lng)


def _fallback_route(
    from_lat: float, from_lng: float, to_lat: float, to_lng: float
) -> dict:
    """
    Fallback when OSRM is unavailable: straight-line distance with estimated duration.
    Assumes average speed of 25 km/h in city traffic.
    """
    from ..utils.geo import haversine_distance

    dist = haversine_distance(from_lat, from_lng, to_lat, to_lng)
    # Estimate duration: multiply straight-line by 1.3 for road factor, 25 km/h avg speed
    road_dist = dist * 1.3
    duration = (road_dist / 25) * 60  # minutes

    return {
        "distance_km": round(road_dist, 2),
        "duration_min": round(duration, 1),
        "geometry": [[from_lat, from_lng], [to_lat, to_lng]],  # straight line
    }


async def get_eta(
    from_lat: float, from_lng: float, to_lat: float, to_lng: float
) -> float:
    """Get just the ETA in minutes between two points."""
    route = await get_route(from_lat, from_lng, to_lat, to_lng)
    return route["duration_min"]
