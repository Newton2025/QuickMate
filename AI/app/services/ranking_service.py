"""
Ranking service — weighted scoring formula for partner quality ranking.

Score = (distance_score × 0.40) +
        (rating_score × 0.20) +
        (acceptance_rate_score × 0.20) +
        (completion_rate_score × 0.10) +
        (response_time_score × 0.10)
"""


WEIGHTS = {
    "distance": 0.40,
    "rating": 0.20,
    "acceptance_rate": 0.20,
    "completion_rate": 0.10,
    "response_time": 0.10,
}


def _normalize_distance(distance_km: float, max_radius_km: float) -> float:
    """Closer partners get higher scores. 0 km = 100, max_radius = 0."""
    return max(0, 100 - (distance_km / max_radius_km * 100))


def _normalize_rating(rating: float) -> float:
    """Rating out of 5 normalized to 0-100."""
    return (rating / 5.0) * 100


def _normalize_acceptance_rate(rate: float) -> float:
    """Acceptance rate (0-1) normalized to 0-100."""
    return rate * 100


def _normalize_completion_rate(rate: float) -> float:
    """Completion rate (0-1) normalized to 0-100."""
    return rate * 100


def _normalize_response_time(avg_sec: float) -> float:
    """Faster response = higher score. 0 sec = 100, 300+ sec = 0."""
    return max(0, 100 - min(avg_sec / 300 * 100, 100))


def rank_partner(
    distance_km: float,
    rating: float = 3.0,
    acceptance_rate: float = 0.5,
    completion_rate: float = 0.5,
    avg_response_sec: float = 120,
    max_radius_km: float = 20,
) -> dict:
    """
    Calculate a composite score for a single partner.

    Returns a dict with the total score (0-100) and per-metric breakdown.
    """
    breakdown = {
        "distance": round(_normalize_distance(distance_km, max_radius_km), 2),
        "rating": round(_normalize_rating(rating), 2),
        "acceptance_rate": round(_normalize_acceptance_rate(acceptance_rate), 2),
        "completion_rate": round(_normalize_completion_rate(completion_rate), 2),
        "response_time": round(_normalize_response_time(avg_response_sec), 2),
    }

    score = sum(breakdown[k] * WEIGHTS[k] for k in WEIGHTS)

    return {
        "score": round(score, 2),
        "breakdown": breakdown,
    }


def rank_partners(
    partners: list[dict],
    max_radius_km: float = 20,
) -> list[dict]:
    """
    Rank a list of partners by composite score.

    Each partner dict must have: partner_id, distance_km.
    Optional: rating, acceptance_rate, completion_rate, avg_response_sec.

    Returns sorted list with scores (highest first).
    """
    results = []
    for p in partners:
        ranking = rank_partner(
            distance_km=p["distance_km"],
            rating=p.get("rating", 3.0),
            acceptance_rate=p.get("acceptance_rate", 0.5),
            completion_rate=p.get("completion_rate", 0.5),
            avg_response_sec=p.get("avg_response_sec", 120),
            max_radius_km=max_radius_km,
        )
        results.append({
            "partner_id": p["partner_id"],
            "distance_km": p["distance_km"],
            "score": ranking["score"],
            "breakdown": ranking["breakdown"],
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results
