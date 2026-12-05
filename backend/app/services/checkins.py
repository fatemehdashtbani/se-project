"""Daily check-in services: local-day resolution, streaks and idempotency (F-043).

A check-in's ``local_date`` is derived from the user's stored IANA time zone at
the moment of the request, and that zone is snapshotted on the row (ADR-0003,
ADR-0004). Streaks walk stored ``local_date`` values, so a later zone change
never rewrites history and a 23- or 25-hour DST day still counts as one day.
"""

import uuid
from collections import defaultdict
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.db.models import Routine, RoutineCheckIn, User


@dataclass(frozen=True)
class RoutineStats:
    """Completion figures of one routine as the UI shows them."""

    checked_in_today: bool
    streak: int
    total_checkins: int


def local_date_in_zone(timezone: str, moment: datetime | None = None) -> date:
    """Return the calendar date of ``moment`` in ``timezone``.

    An unknown zone falls back to UTC instead of failing the request: the zone is
    validated when it is stored, so this only guards legacy rows.
    """
    try:
        zone = ZoneInfo(timezone)
    except (ZoneInfoNotFoundError, ValueError):
        zone = ZoneInfo("UTC")

    instant = moment or datetime.now(UTC)
    if instant.tzinfo is None:
        instant = instant.replace(tzinfo=UTC)
    return instant.astimezone(zone).date()


def _stats(dates: set[date], today: date) -> RoutineStats:
    """Count today's state, the current streak and the total check-ins."""
    checked_in_today = today in dates

    # A streak stays alive until a day is missed: when today is not checked yet,
    # counting starts at yesterday so the card does not reset at midnight.
    cursor = today if checked_in_today else today - timedelta(days=1)
    streak = 0
    while cursor in dates:
        streak += 1
        cursor -= timedelta(days=1)

    return RoutineStats(
        checked_in_today=checked_in_today,
        streak=streak,
        total_checkins=len(dates),
    )


async def stats_for_routines(
    session: AsyncSession, user: User, routine_ids: list[uuid.UUID]
) -> dict[uuid.UUID, RoutineStats]:
    """Return stats for every id in ``routine_ids`` (zeroes for unchecked ones)."""
    if not routine_ids:
        return {}

    rows = await session.scalars(
        select(RoutineCheckIn).where(RoutineCheckIn.routine_id.in_(routine_ids))
    )
    dates_by_routine: dict[uuid.UUID, set[date]] = defaultdict(set)
    for row in rows:
        dates_by_routine[row.routine_id].add(row.local_date)

    today = local_date_in_zone(user.timezone)
    return {
        routine_id: _stats(dates_by_routine.get(routine_id, set()), today)
        for routine_id in routine_ids
    }


async def routine_stats(
    session: AsyncSession, user: User, routine: Routine
) -> RoutineStats:
    """Return the stats of one routine."""
    stats = await stats_for_routines(session, user, [routine.id])
    return stats[routine.id]


async def check_in(session: AsyncSession, user: User, routine: Routine) -> None:
    """Record today's check-in, idempotently.

    The unique ``(routine_id, local_date)`` constraint is the source of truth: a
    concurrent or repeated request loses the insert race and is treated as
    already checked in instead of producing a second row.
    """
    today = local_date_in_zone(user.timezone)
    existing = await session.scalar(
        select(RoutineCheckIn.id).where(
            RoutineCheckIn.routine_id == routine.id,
            RoutineCheckIn.local_date == today,
        )
    )
    if existing is not None:
        return

    session.add(
        RoutineCheckIn(
            routine_id=routine.id,
            user_id=user.id,
            local_date=today,
            timezone=user.timezone,
        )
    )
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()


async def undo_check_in(session: AsyncSession, user: User, routine: Routine) -> None:
    """Remove today's check-in, treating a missing row as already undone."""
    today = local_date_in_zone(user.timezone)
    await session.execute(
        delete(RoutineCheckIn).where(
            RoutineCheckIn.routine_id == routine.id,
            RoutineCheckIn.local_date == today,
        )
    )
    await session.commit()
