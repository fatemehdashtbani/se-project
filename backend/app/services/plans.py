"""Subscription plan services and server-side plan-limit enforcement (F-043)."""

import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.infrastructure.db.models import Routine, SubscriptionPlan, User
from app.services.admin import AdminUserNotFoundError, display_name, record_log


class PlanNotFoundError(AppError):
    """Raised when a plan id or code does not exist in the catalogue."""

    status_code = 404
    code = "PLAN_NOT_FOUND"
    message = "Subscription plan not found."


class PlanLimitReachedError(AppError):
    """Raised when a user would exceed the active-routine limit of their plan."""

    status_code = 403
    code = "PLAN_LIMIT_REACHED"
    message = "Active routine limit reached for your current subscription plan."


async def list_plans(session: AsyncSession) -> list[SubscriptionPlan]:
    """Return every plan, cheapest first."""
    return list(
        (
            await session.scalars(
                select(SubscriptionPlan).order_by(
                    SubscriptionPlan.price_monthly_toman, SubscriptionPlan.code
                )
            )
        ).all()
    )


async def get_plan_by_code(
    session: AsyncSession, code: str
) -> SubscriptionPlan | None:
    """Return the catalogue row for ``code``, or ``None`` when it is unknown."""
    return await session.scalar(
        select(SubscriptionPlan).where(SubscriptionPlan.code == code)
    )


async def get_plan(session: AsyncSession, plan_id: uuid.UUID) -> SubscriptionPlan:
    """Load one plan or raise PLAN_NOT_FOUND."""
    plan = await session.get(SubscriptionPlan, plan_id)
    if plan is None:
        raise PlanNotFoundError
    return plan


async def count_active_routines(session: AsyncSession, user: User) -> int:
    """Return how many live routines the account currently owns."""
    return int(
        await session.scalar(
            select(func.count())
            .select_from(Routine)
            .where(Routine.user_id == user.id, Routine.deleted_at.is_(None))
        )
        or 0
    )


async def enforce_routine_quota(session: AsyncSession, user: User) -> None:
    """Refuse a new routine when the account already met its plan limit.

    A missing plan row (or ``max_routines = NULL``) means unlimited, so accounts
    created before the catalogue existed are never locked out.
    """
    plan = await get_plan_by_code(session, user.plan_code)
    if plan is None or plan.max_routines is None:
        return

    if await count_active_routines(session, user) >= plan.max_routines:
        raise PlanLimitReachedError


async def plan_overview(session: AsyncSession, user: User) -> dict[str, Any]:
    """Build the payload of ``GET /api/v1/plans`` for ``user``."""
    current = await get_plan_by_code(session, user.plan_code)
    return {
        "current_plan": current,
        "active_routines_count": await count_active_routines(session, user),
        "plans": await list_plans(session),
    }


async def count_subscribers(session: AsyncSession, code: str) -> int:
    """Return how many accounts currently sit on ``code``."""
    return int(
        await session.scalar(
            select(func.count()).select_from(User).where(User.plan_code == code)
        )
        or 0
    )


async def update_plan(
    session: AsyncSession,
    admin: User,
    plan_id: uuid.UUID,
    values: dict[str, Any],
) -> SubscriptionPlan:
    """Apply the supplied plan fields and audit the change."""
    plan = await get_plan(session, plan_id)
    for field, value in values.items():
        setattr(plan, field, value)

    await record_log(
        session,
        level="audit",
        event="plan.updated",
        message=f"{display_name(admin)} updated plan {plan.code}",
        actor_id=admin.id,
    )
    await session.commit()
    await session.refresh(plan)
    return plan


async def set_user_plan(
    session: AsyncSession, admin: User, user_id: uuid.UUID, plan_code: str
) -> User:
    """Move one account onto ``plan_code`` and audit the change.

    Downgrades never delete data: routines over the new limit simply block new
    creations until the user archives some (ADR-0009).
    """
    target = await session.get(User, user_id)
    if target is None:
        raise AdminUserNotFoundError
    if target.id == admin.id:
        raise AppError(
            "You cannot change your own subscription plan.",
            code="CANNOT_TARGET_SELF",
            status_code=400,
        )

    plan = await get_plan_by_code(session, plan_code)
    if plan is None:
        raise PlanNotFoundError

    previous = target.plan_code
    target.plan_code = plan.code
    await record_log(
        session,
        level="audit",
        event="user.plan_changed",
        message=(
            f"{display_name(admin)} moved {target.email} from {previous} "
            f"to {plan.code}"
        ),
        actor_id=admin.id,
    )
    await session.commit()
    await session.refresh(target)
    return target
