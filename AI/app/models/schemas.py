"""
Pydantic request/response schemas for all AI service endpoints.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ─── Location ────────────────────────────────────────────────────────────────

class LocationUpdate(BaseModel):
    partner_id: Optional[str] = None
    customer_id: Optional[str] = None
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    is_available: Optional[bool] = None


class LocationResponse(BaseModel):
    id: str
    latitude: float
    longitude: float
    is_available: Optional[bool] = None
    last_updated: str


# ─── Matching ────────────────────────────────────────────────────────────────

class MatchRequest(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    max_radius_km: Optional[float] = Field(default=20, ge=1, le=50)
    limit: Optional[int] = Field(default=10, ge=1, le=50)


class MatchResult(BaseModel):
    partner_id: str
    distance_km: float
    latitude: float
    longitude: float
    is_available: bool


# ─── Dispatch ────────────────────────────────────────────────────────────────

class DispatchCreateJob(BaseModel):
    booking_id: str
    customer_id: str
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class DispatchAcceptReject(BaseModel):
    job_id: int
    partner_id: str


class JobAssignment(BaseModel):
    job_id: int
    booking_id: str
    partner_id: str
    status: str
    rank_score: float
    offered_at: str


class DispatchJobResponse(BaseModel):
    id: int
    booking_id: str
    customer_id: str
    latitude: float
    longitude: float
    status: str
    created_at: str
    assignments: list[JobAssignment] = []


# ─── Ranking ─────────────────────────────────────────────────────────────────

class PartnerForRanking(BaseModel):
    partner_id: str
    distance_km: float
    rating: float = Field(default=3.0, ge=0, le=5)
    acceptance_rate: float = Field(default=0.5, ge=0, le=1)
    completion_rate: float = Field(default=0.5, ge=0, le=1)
    avg_response_sec: float = Field(default=120, ge=0)


class RankRequest(BaseModel):
    partners: list[PartnerForRanking]
    max_radius_km: float = Field(default=20, ge=1)


class RankedPartner(BaseModel):
    partner_id: str
    score: float
    distance_km: float
    breakdown: dict[str, float]


# ─── Route ───────────────────────────────────────────────────────────────────

class RouteRequest(BaseModel):
    from_lat: float = Field(..., ge=-90, le=90)
    from_lng: float = Field(..., ge=-180, le=180)
    to_lat: float = Field(..., ge=-90, le=90)
    to_lng: float = Field(..., ge=-180, le=180)


class RouteResponse(BaseModel):
    distance_km: float
    duration_min: float
    geometry: list[list[float]]  # [[lat, lng], ...]


# ─── Health ──────────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str
    service: str
    database: str
