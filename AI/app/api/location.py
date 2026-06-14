"""
Location API endpoints — real-time partner and customer location tracking.
"""

from fastapi import APIRouter, HTTPException
from ..models.schemas import LocationUpdate, LocationResponse
from ..services.location_service import (
    upsert_partner_location,
    upsert_customer_location,
    get_partner_location,
    get_customer_location,
    get_all_available_partners,
)

router = APIRouter(prefix="/location", tags=["Location"])


@router.post("/update-partner", response_model=LocationResponse)
async def update_partner_location(body: LocationUpdate):
    """Update a partner's live GPS location."""
    if not body.partner_id:
        raise HTTPException(status_code=400, detail="partner_id is required")

    result = await upsert_partner_location(
        partner_id=body.partner_id,
        latitude=body.latitude,
        longitude=body.longitude,
        is_available=body.is_available,
    )
    return result


@router.post("/update-customer", response_model=LocationResponse)
async def update_customer_location(body: LocationUpdate):
    """Update a customer's live GPS location."""
    if not body.customer_id:
        raise HTTPException(status_code=400, detail="customer_id is required")

    result = await upsert_customer_location(
        customer_id=body.customer_id,
        latitude=body.latitude,
        longitude=body.longitude,
    )
    return result


@router.get("/partner/{partner_id}")
async def get_partner(partner_id: str):
    """Get a partner's current location."""
    loc = await get_partner_location(partner_id)
    if not loc:
        raise HTTPException(status_code=404, detail="Partner location not found")
    return loc


@router.get("/customer/{customer_id}")
async def get_customer(customer_id: str):
    """Get a customer's current location."""
    loc = await get_customer_location(customer_id)
    if not loc:
        raise HTTPException(status_code=404, detail="Customer location not found")
    return loc


@router.get("/partners/available")
async def list_available_partners():
    """Get all currently available partners with their locations."""
    return await get_all_available_partners()
