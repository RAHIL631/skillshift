import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(r"c:\Users\Rahil hassan\OneDrive\Desktop\SkillShift\reskilling-os\.env")
print(f"Checking path: {env_path}")
print(f"Exists: {env_path.exists()}")

if env_path.exists():
    with open(env_path, 'r') as f:
        print("First 2 lines of file:")
        print(f.readline())
        print(f.readline())

load_dotenv(dotenv_path=env_path, override=True)
print(f"DATABASE_URL: {os.getenv('DATABASE_URL')}")
print(f"SUPABASE_URL: {os.getenv('SUPABASE_URL')}")
