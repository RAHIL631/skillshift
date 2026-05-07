import os
import psycopg2
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

schemas = [
    "auth_app",
    "skills",
    "risk",
    "paths",
    "certs",
    "jobs",
    "notifications",
    "analytics"
]

def init_schemas():
    try:
        print(f"Connecting to database...")
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cur = conn.cursor()
        
        for schema in schemas:
            print(f"Creating schema: {schema}...")
            cur.execute(f"CREATE SCHEMA IF NOT EXISTS {schema};")
            cur.execute(f"ALTER SCHEMA {schema} OWNER TO postgres;")
            cur.execute(f"GRANT ALL ON SCHEMA {schema} TO postgres;")
            cur.execute(f"GRANT ALL ON SCHEMA {schema} TO anon, authenticated, service_role;")
            print(f"✅ Schema {schema} ready with permissions and ownership.")
            
        cur.close()
        conn.close()
        print("\n🚀 All schemas initialized successfully!")
        return True
    except Exception as e:
        print(f"❌ Failed to initialize schemas: {e}")
        return False

if __name__ == "__main__":
    init_schemas()
