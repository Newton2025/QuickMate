"""
Ranking API endpoints — AI-powered partner quality scoring.
"""

from fastapi import APIRouter
from ..models.schemas import RankRequest, RankedPartner
from ..services.ranking_service import rank_partners

router = APIRouter(prefix="/rank", tags=["Ranking"])


@router.post("/partners", response_model=list[RankedPartner])
async def rank_partner_list(body: RankRequest):
    """
    Rank a list of partners using weighted composite scoring.

    Score formula:
      Distance (40%) + Rating (20%) + Acceptance Rate (20%) +
      Completion Rate (10%) + Response Time (10%)

    Returns partners sorted by score (highest first).
    """
    partners_data = [p.model_dump() for p in body.partners]

    results = rank_partners(
        partners=partners_data,
        max_radius_km=body.max_radius_km,
    )
    return results
