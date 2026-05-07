import os
from logging.config import fileConfig
from sqlalchemy import engine_from_config
from sqlalchemy import pool
from alembic import context
from shared.db.database import Base
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables from .env file
current_file = Path(__file__).resolve()
# services/service/migrations/env.py -> project-root/.env
root_path = current_file.parent.parent.parent.parent
env_path = root_path / ".env"
load_dotenv(dotenv_path=env_path, override=True)

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def get_url():
    return os.getenv("DATABASE_URL")

def get_schema():
    return os.getenv("DB_SCHEMA", "risk")

def run_migrations_offline() -> None:
    url = get_url()
    schema = get_schema()
    from sqlalchemy import text
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        version_table_schema=schema,
    )
    with context.begin_transaction():
        context.execute(text(f"SET search_path TO {schema}"))
        context.run_migrations()

def run_migrations_online() -> None:
    url = get_url()
    schema = get_schema()
    from sqlalchemy import create_engine, text
    connectable = create_engine(url, poolclass=pool.NullPool)
    
    with connectable.connect() as connection:
        connection.execute(text(f"SET search_path TO {schema}"))
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            version_table_schema=schema,
        )
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
