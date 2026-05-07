"""initial schema

Revision ID: 001
Revises: 
Create Date: 2026-03-12 09:15:00.000000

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
    # Enable TimescaleDB if possible
    op.execute("CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;")

    # Platform Events
    op.create_table(
        'platform_events',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('event_type', sa.String(length=100), nullable=False),
        sa.Column('properties', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('timestamp', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id', 'timestamp') # Primary key must include partition column in TimescaleDB
    )

    # Create Hypertable
    op.execute("SELECT create_hypertable('platform_events', 'timestamp');")

    # Daily Metrics
    op.create_table(
        'daily_metrics',
        sa.Column('date', sa.Date(), nullable=False),
        sa.Column('metrics', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('date')
    )


def downgrade() -> None:
    op.drop_table('daily_metrics')
    op.drop_table('platform_events')
    op.execute("DROP EXTENSION IF EXISTS timescaledb;")
