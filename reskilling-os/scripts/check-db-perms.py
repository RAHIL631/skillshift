import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

def check_perms():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        cur.execute("SELECT current_user, session_user;")
        user_info = cur.fetchone()
        print(f"Current User: {user_info[0]}, Session User: {user_info[1]}")
        
        cur.execute("SELECT schema_name, schema_owner FROM information_schema.schemata WHERE schema_name IN ('auth', 'public');")
        schemas = cur.fetchall()
        print("\nSchema Ownership:")
        for s in schemas:
            print(f"  Schema: {s[0]}, Owner: {s[1]}")
            
        cur.execute("SELECT tablename, tableowner FROM pg_catalog.pg_tables WHERE schemaname = 'auth';")
        tables = cur.fetchall()
        print("\nTables in 'auth':")
        for t in tables:
            print(f"  Table: {t[0]}, Owner: {t[1]}")
            
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_perms()
