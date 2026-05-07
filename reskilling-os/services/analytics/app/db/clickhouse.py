import os
import aiohttp
from aiochclient import ChClient

CLICKHOUSE_URL = os.getenv("CLICKHOUSE_URL", "http://localhost:8123")
CLICKHOUSE_USER = os.getenv("CLICKHOUSE_USER", "default")
CLICKHOUSE_PASSWORD = os.getenv("CLICKHOUSE_PASSWORD", "")
CLICKHOUSE_DB = os.getenv("CLICKHOUSE_DB", "reskilling_analytics")

_session: aiohttp.ClientSession | None = None
_client: ChClient | None = None

async def get_ch_client() -> ChClient:
    global _session, _client
    if _client is None:
        _session = aiohttp.ClientSession()
        _client = ChClient(
            _session, 
            url=CLICKHOUSE_URL, 
            user=CLICKHOUSE_USER, 
            password=CLICKHOUSE_PASSWORD, 
            database=CLICKHOUSE_DB
        )
    return _client

async def close_ch_client():
    global _session, _client
    if _client:
        await _client.close()
    if _session:
        await _session.close()
    _client = None
    _session = None

async def init_clickhouse():
    """Create the database and base tables if they don't exist."""
    session = aiohttp.ClientSession()
    # Execute against 'default' DB first to create our target DB
    setup_client = ChClient(session, url=CLICKHOUSE_URL, user=CLICKHOUSE_USER, password=CLICKHOUSE_PASSWORD)
    
    await setup_client.execute(f"CREATE DATABASE IF NOT EXISTS {CLICKHOUSE_DB}")
    await setup_client.close()
    await session.close()
    
    # Now connect to the actual DB
    client = await get_ch_client()
    
    # 1. Base Events Table (Universal Sink)
    await client.execute("""
        CREATE TABLE IF NOT EXISTS events (
            event_id UUID,
            user_id UUID,
            event_type LowCardinality(String),
            properties String,
            session_id UUID,
            timestamp DateTime64(3),
            date Date MATERIALIZED toDate(timestamp)
        ) ENGINE = MergeTree()
        PARTITION BY toYYYYMM(timestamp)
        ORDER BY (user_id, timestamp)
    """)
    
    # 2. Skill Scores History
    await client.execute("""
        CREATE TABLE IF NOT EXISTS skill_scores_history (
            user_id UUID,
            skill_domain_id UUID,
            skill_domain_name LowCardinality(String),
            score Float32,
            recorded_at DateTime64(3)
        ) ENGINE = MergeTree() 
        ORDER BY (user_id, skill_domain_id, recorded_at)
    """)
    
    # 3. Macro Job Market Signals
    await client.execute("""
        CREATE TABLE IF NOT EXISTS job_market_signals (
            role_name LowCardinality(String),
            metric LowCardinality(String),
            value Float64,
            recorded_at DateTime64(3)
        ) ENGINE = MergeTree() 
        ORDER BY (role_name, recorded_at)
    """)
    
    print("ClickHouse schema initialized.")
