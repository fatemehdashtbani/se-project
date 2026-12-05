"""Request and response schemas for subscription plans (F-043)."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

PlanCode = Literal["free", "pro"]


class PlanResponse(BaseModel):
    """One subscription tier as users and administrators see it."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    code: str
    name: str
    description: str
    price_monthly_toman: int
    max_routines: int | None
    mentor_access: bool
    is_active: bool


class PlansOverviewResponse(BaseModel):
    """The caller's plan, its usage and the catalogue (``GET /api/v1/plans``)."""

    current_plan: PlanResponse | None
    active_routines_count: int
    plans: list[PlanResponse]


class AdminPlanResponse(PlanResponse):
    """A plan plus the two fields only the admin panel shows."""

    subscribers_count: int
    updated_at: datetime


class AdminPlanListResponse(BaseModel):
    """Every subscription tier, cheapest first."""

    items: list[AdminPlanResponse]
    total: int


class AdminPlanUpdate(BaseModel):
    """Partially update one plan (``PUT /api/v1/admin/plans/{id}``)."""

    name: str | None = Field(default=None, max_length=80)
    description: str | None = None
    price_monthly_toman: int | None = Field(default=None, ge=0)
    max_routines: int | None = Field(default=None, ge=1, le=1000)
    mentor_access: bool | None = None
    is_active: bool | None = None

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str | None) -> str | None:
        """Trim a supplied name and reject one that is only whitespace."""
        if value is None:
            return None
        name = value.strip()
        if not name:
            raise ValueError("name must not be blank")
        return name

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        """Trim a supplied description."""
        return None if value is None else value.strip()


class UserPlanChangeRequest(BaseModel):
    """Payload of ``POST /api/v1/admin/users/{id}/plan``."""

    plan_code: PlanCode
