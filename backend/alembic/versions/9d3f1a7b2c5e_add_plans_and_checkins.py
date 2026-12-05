"""add subscription plans, user plan code and routine check-ins

Revision ID: 9d3f1a7b2c5e
Revises: c2d5e8a1f3b7
Create Date: 2026-12-05 23:45:00.000000

"""

import uuid
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "9d3f1a7b2c5e"
down_revision: str | Sequence[str] | None = "c2d5e8a1f3b7"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

FREE_PLAN_ID = uuid.UUID("11111111-1111-4111-8111-111111111111")
PRO_PLAN_ID = uuid.UUID("22222222-2222-4222-8222-222222222222")


def upgrade() -> None:
    """Add plan tiers, the account plan code and daily check-ins (F-043)."""
    op.add_column(
        "users",
        sa.Column(
            "plan_code",
            sa.String(length=20),
            nullable=False,
            server_default="free",
        ),
    )

    op.create_table(
        "subscription_plans",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("code", sa.String(length=20), nullable=False),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column(
            "price_monthly_toman", sa.Integer(), server_default="0", nullable=False
        ),
        sa.Column("max_routines", sa.Integer(), nullable=True),
        sa.Column(
            "mentor_access", sa.Boolean(), server_default=sa.false(), nullable=False
        ),
        sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_subscription_plans_code",
        "subscription_plans",
        ["code"],
        unique=True,
    )

    # Seed the two tiers the UI knows. Existing accounts stay on `free`.
    plans_table = sa.table(
        "subscription_plans",
        sa.column("id", sa.Uuid()),
        sa.column("code", sa.String()),
        sa.column("name", sa.String()),
        sa.column("description", sa.Text()),
        sa.column("price_monthly_toman", sa.Integer()),
        sa.column("max_routines", sa.Integer()),
        sa.column("mentor_access", sa.Boolean()),
        sa.column("is_active", sa.Boolean()),
    )
    op.bulk_insert(
        plans_table,
        [
            {
                "id": FREE_PLAN_ID,
                "code": "free",
                "name": "رایگان",
                "description": "شروع رایگان با تا پنج روتین فعال.",
                "price_monthly_toman": 0,
                "max_routines": 5,
                "mentor_access": False,
                "is_active": True,
            },
            {
                "id": PRO_PLAN_ID,
                "code": "pro",
                "name": "پرو",
                "description": "روتین نامحدود و دسترسی به مربی.",
                "price_monthly_toman": 149_000,
                "max_routines": None,
                "mentor_access": True,
                "is_active": True,
            },
        ],
    )

    op.create_table(
        "routine_check_ins",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("routine_id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("local_date", sa.Date(), nullable=False),
        sa.Column("timezone", sa.String(length=64), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["routine_id"], ["routines.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "routine_id",
            "local_date",
            name="uq_routine_check_ins_routine_day",
        ),
    )
    op.create_index(
        "ix_routine_check_ins_routine_id",
        "routine_check_ins",
        ["routine_id"],
        unique=False,
    )
    op.create_index(
        "ix_routine_check_ins_user_id",
        "routine_check_ins",
        ["user_id"],
        unique=False,
    )
    op.create_index(
        "ix_routine_check_ins_user_date",
        "routine_check_ins",
        ["user_id", "local_date"],
        unique=False,
    )


def downgrade() -> None:
    """Remove check-ins, the seeded plans and the account plan code."""
    op.drop_index("ix_routine_check_ins_user_date", table_name="routine_check_ins")
    op.drop_index("ix_routine_check_ins_user_id", table_name="routine_check_ins")
    op.drop_index("ix_routine_check_ins_routine_id", table_name="routine_check_ins")
    op.drop_table("routine_check_ins")

    op.drop_index("ix_subscription_plans_code", table_name="subscription_plans")
    op.drop_table("subscription_plans")

    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_column("plan_code")
