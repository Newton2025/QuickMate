"""
Geospatial utilities — Haversine distance, coordinate validation, spatial indexing.
"""

import math
from typing import Optional


def validate_coordinates(lat: float, lng: float) -> bool:
    """Check if latitude and longitude are within valid ranges."""
    return -90 <= lat <= 90 and -180 <= lng <= 180


def haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """
    Calculate the great-circle distance between two points on Earth
    using the Haversine formula.

    Returns distance in kilometers.
    """
    R = 6371.0  # Earth's radius in km

    lat1_r = math.radians(lat1)
    lat2_r = math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)

    a = (math.sin(dlat / 2) ** 2 +
         math.cos(lat1_r) * math.cos(lat2_r) * math.sin(dlng / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c


def km_to_degrees(km: float) -> float:
    """
    Approximate conversion from kilometers to degrees latitude.
    Used for bounding-box queries (1 degree ≈ 111 km).
    """
    return km / 111.0


def bounding_box(lat: float, lng: float, radius_km: float) -> tuple[float, float, float, float]:
    """
    Calculate a bounding box around a point for fast spatial pre-filtering.
    Returns (min_lat, min_lng, max_lat, max_lng).
    """
    delta = km_to_degrees(radius_km)
    return (
        lat - delta,
        lng - delta,
        lat + delta,
        lng + delta,
    )
