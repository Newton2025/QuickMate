"""
Dispatch API endpoints — Uber/Ola style smart job dispatch.
"""

from fastapi import APIRouter, HTTPException
from ..models.schemas import DispatchCreateJob, DispatchAcceptReject
from ..services.dispatch_service import (
    create_dispatch_job,
    accept_dispatch_job,
    reject_dispatch_job,
    get_assigned_jobs,
)

router = APIRouter(prefix="/dispatch", tags=["Dispatch"])


@router.post("/create-job")
async def create_job(body: DispatchCreateJob):
    """
    Create a dispatch job when a customer books a service.

    Automatically finds nearest partners, ranks them, and offers the job
    to the top 3. Partners are notified via WebSocket.
    """
    result = await create_dispatch_job(
        booking_id=body.booking_id,
        customer_id=body.customer_id,
        latitude=body.latitude,
        longitude=body.longitude,
    )
    return result


@router.post("/accept-job")
async def accept_job(body: DispatchAcceptReject):
    """
    Partner accepts a dispatch job.

    First partner to accept wins. All other assignments are cancelled.
    Uses mutex lock to prevent race conditions.
    """
    try:
        result = await accept_dispatch_job(
            job_id=body.job_id,
            partner_id=body.partner_id,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/reject-job")
async def reject_job(body: DispatchAcceptReject):
    """
    Partner rejects a dispatch job.

    The job may be offered to the next partner in the queue.
    """
    result = await reject_dispatch_job(
        job_id=body.job_id,
        partner_id=body.partner_id,
    )
    return result


@router.get("/assigned-jobs/{partner_id}")
async def assigned_jobs(partner_id: str):
    """
    Get all jobs currently offered or accepted by this partner.

    Partners only see jobs specifically assigned to them — no broadcasting.
    """
    jobs = await get_assigned_jobs(partner_id)
    return jobs
