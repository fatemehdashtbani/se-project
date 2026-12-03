from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.infrastructure.db.models import MentorProgram
from app.schemas.mentor_program import MentorProgramCreate

async def create_program(session: AsyncSession, mentor_id: UUID, data: MentorProgramCreate) -> MentorProgram:
    program = MentorProgram(**data.model_dump(), mentor_id=mentor_id)
    session.add(program)
    await session.commit()
    await session.refresh(program)
    return program

async def get_programs_for_user(session: AsyncSession, user_id: UUID):
    result = await session.execute(select(MentorProgram).where(MentorProgram.user_id == user_id))
    return result.scalars().all()

async def get_programs_by_mentor(session: AsyncSession, mentor_id: UUID):
    result = await session.execute(select(MentorProgram).where(MentorProgram.mentor_id == mentor_id))
    return result.scalars().all()
