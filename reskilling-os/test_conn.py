import os
import psycopg2
from urllib.parse import quote_plus

# Try both formats
hosts = [
    "fbxamrnlnexmwdngsnua.supabase.co",
    "db.fbxamrnlnexmwdngsnua.supabase.co"
]
password = "Rahil@78678"

for host in hosts:
    for port in ["5432", "6543"]:
        try:
            print(f"Testing {host}:{port}...")
            conn = psycopg2.connect(
                dbname="postgres",
                user="postgres",
                password=password,
                host=host,
                port=port,
                connect_timeout=5
            )
            print(f"✅ Success: {host}:{port}")
            conn.close()
        except Exception as e:
            print(f"❌ Failed: {host}:{port} - {e}")
