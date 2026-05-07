"""initial schema

Revision ID: 001
Revises: 
Create Date: 2026-03-12 08:52:00.000000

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
    # Skill Domains
    op.create_table(
        'skill_domains',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('category', sa.String(length=100), nullable=False),
        sa.Column('parent_id', sa.Integer(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('icon_url', sa.String(length=512), nullable=True),
        sa.ForeignKeyConstraint(['parent_id'], ['skill_domains.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

    # Assessment Templates
    op.create_table(
        'assessment_templates',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('role_target', sa.String(length=100), nullable=False),
        sa.Column('config', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )

    # Questions
    op.create_table(
        'questions',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('template_id', sa.Integer(), nullable=False),
        sa.Column('text', sa.Text(), nullable=False),
        sa.Column('type', sa.String(length=50), nullable=False),
        sa.Column('options', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('correct_answer', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('difficulty', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['template_id'], ['assessment_templates.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )

    # User Assessments
    op.create_table(
        'user_assessments',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('template_id', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('responses', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('score', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['template_id'], ['assessment_templates.id'], ),
        sa.PrimaryKeyConstraint('id')
    )

    # Skill Profiles
    op.create_table(
        'skill_profiles',
        sa.Column('user_id', sa.UUID(), nullable=False),
        sa.Column('skills', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('user_id')
    )
    # GIN index on skill_profiles.skills
    op.create_index('ix_skill_profiles_skills', 'skill_profiles', ['skills'], unique=False, postgresql_using='gin')


def downgrade() -> None:
    op.drop_index('ix_skill_profiles_skills', table_name='skill_profiles', postgresql_using='gin')
    op.drop_table('skill_profiles')
    op.drop_table('user_assessments')
    op.drop_table('questions')
    op.drop_table('assessment_templates')
    op.drop_table('skill_domains')
