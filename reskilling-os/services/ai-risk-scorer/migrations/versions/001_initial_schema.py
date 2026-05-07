"""initial schema

Revision ID: 001
Revises: 
Create Date: 2026-03-12 08:55:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Role Risk Profiles
    op.create_table(
        'role_risk_profiles',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('role_name', sa.String(length=255), nullable=False),
        sa.Column('risk_score', sa.Float(), nullable=False),
        sa.Column('risk_level', sa.String(length=50), nullable=False),
        sa.Column('tasks', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('metadata', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('role_name')
    )

    # User Risk Snapshots
    op.create_table(
        'user_risk_snapshots',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('role_name', sa.String(length=255), nullable=False),
        sa.Column('personal_score', sa.Float(), nullable=False),
        sa.Column('computed_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable = False),
        sa.PrimaryKeyConstraint('id')
    )

    # Industry Trends
    op.create_table(
        'industry_trends',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('industry', sa.String(length=255), nullable=False),
        sa.Column('month_year', sa.String(length=7), nullable=False), # YYYY-MM
        sa.Column('metrics', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade() -> None:
    op.drop_table('industry_trends')
    op.drop_table('user_risk_snapshots')
    op.drop_table('role_risk_profiles')
