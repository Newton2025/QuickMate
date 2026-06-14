"""
Matching service — finds nearest available partners using Haversine + spatial pre-filtering.
"""

from ..utils.geo import haversine_distance, bounding_box
from .location_service import get_all_available_partners


# Progressive radius search tiers (in km)
SEARCH_RADII = [3, 5, 10, 20]


async def find_nearest_partners(
    lat: float,
    lng: float,
    max_radius_km: float = 20,
    limit: int = 10,
) -> list[dict]:
    """
    Find the nearest available partners to a given customer location.

    Uses progressive radius search: 3km → 5km → 10km → 20km.
    Returns a list sorted by distance (nearest first).
    """
    all_partners = await get_all_available_partners()

    if not all_partners:
        return []

    # Try each radius tier until we find partners
    for radius in SEARCH_RADII:
        if radius > max_radius_km:
            break

        # Step 1: Bounding box pre-filter (fast, O(n))
        min_lat, min_lng, max_lat, max_lng = bounding_box(lat, lng, radius)
        candidates = [
            p for p in all_partners
            if min_lat <= p["latitude"] <= max_lat
            and min_lng <= p["longitude"] <= max_lng
        ]

        if not candidates:
            continue

        # Step 2: Precise Haversine distance calculation
        results = []
        for p in candidates:
            dist = haversine_distance(lat, lng, p["latitude"], p["longitude"])
            if dist <= radius:
                results.append({
                    "partner_id": p["partner_id"],
                    "distance_km": round(dist, 2),
                    "latitude": p["latitude"],
                    "longitude": p["longitude"],
                    "is_available": p["is_available"],
                })

        if results:
            # Sort by distance, nearest first
            results.sort(key=lambda x: x["distance_km"])
            return results[:limit]

    # Final fallback: try max_radius with all partners
    results = []
    for p in all_partners:
        dist = haversine_distance(lat, lng, p["latitude"], p["longitude"])
        if dist <= max_radius_km:
            results.append({
                "partner_id": p["partner_id"],
                "distance_km": round(dist, 2),
                "latitude": p["latitude"],
                "longitude": p["longitude"],
                "is_available": p["is_available"],
            })

    results.sort(key=lambda x: x["distance_km"])
    return results[:limit]
