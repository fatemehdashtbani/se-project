"""Subscription plan routes (F-043). HTTP concerns only."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.infrastructure.db.models import User
from app.infrastructure.db.session import get_session
from app.schemas.plan import PlanResponse, PlansOverviewResponse
from app.services import plans

router = APIRouter(prefix="/api/v1/plans", tags=["plans"])

SessionDep = Annotated[AsyncSession, Depends(get_session)]
CurrentUserDep = Annotated[User, Depends(get_current_user)]


@router.get("", response_model=PlansOverviewResponse)
async def read_overview(
    current_user: CurrentUserDep, session: SessionDep
) -> PlansOverviewResponse:
    """Return the caller's plan, their usage and the catalogue."""
    overview = await plans.plan_overview(session, current_user)
    current: object | None = overview["current_plan"]

    return PlansOverviewResponse(
        current_plan=PlanResponse.model_validate(current) if current is not None else None,
        active_routines_count=overview["active_routines_count"],
        plans=[PlanResponse.model_validate(plan) for plan in overview["plans"]],
    )
