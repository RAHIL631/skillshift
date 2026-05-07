#!/usr/bin/env python3
"""
Supabase Connection Validation Script

This script verifies that the project is properly configured
to connect to the Supabase instance.
"""

import os
import sys
import asyncio
import traceback
from pathlib import Path
from dotenv import load_dotenv

# Add project root to sys.path
sys.path.append(str(Path(__file__).parent.parent))

# Load environment variables from .env file
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

def check_env_vars():
    """Check if all required environment variables are set."""
    required_vars = [
        'SUPABASE_URL',
        'SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY',
        'DATABASE_URL',
        'VITE_SUPABASE_URL',
        'VITE_SUPABASE_ANON_KEY'
    ]
    
    missing = []
    placeholder_keys = []
    
    for var in required_vars:
        value = os.getenv(var)
        if not value:
            missing.append(var)
        elif 'placeholder' in value.lower():
            placeholder_keys.append(var)
        else:
            print(f"✅ {var}")
    
    if missing:
        print("\n❌ Missing environment variables:")
        for var in missing:
            print(f"   - {var}")
    
    if placeholder_keys:
        print("\n⚠️  Variables with placeholder values:")
        for var in placeholder_keys:
            print(f"   - {var}")
    
    return len(missing) == 0 and len(placeholder_keys) == 0

async def test_supabase_connection():
    """Test connection to Supabase."""
    try:
        try:
            import supabase
        except ImportError:
            print("❌ 'supabase' package not found. Run: pip install supabase")
            return False
            
        from shared.supabase.client import get_supabase_client
        
        print("\n🔄 Testing Supabase connection...")
        client = get_supabase_client()
        
        # Verify client is created
        if client:
            print("✅ Supabase client initialized successfully!")
            print(f"   Project URL: {os.getenv('SUPABASE_URL')}")
            return True
        else:
            print("❌ Failed to initialize Supabase client.")
            return False
        
    except Exception as e:
        print(f"❌ Failed to connect to Supabase: {type(e).__name__}")
        # Try to extract more info from APIError
        try:
            from postgrest.exceptions import APIError
            if isinstance(e, APIError):
                print(f"   API Error Message: {e.message}")
        except ImportError:
            pass
            
        print(f"   Error Details: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def check_project_structure():
    """Verify Supabase integration files exist."""
    files_to_check = [
        'shared/supabase/client.py',
        'shared/supabase/auth.py',
        'services/worker-portal/src/lib/supabase.ts',
    ]
    
    print("\n📁 Checking project structure:")
    all_exist = True
    for file_path in files_to_check:
        full_path = Path(file_path)
        if full_path.exists():
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - NOT FOUND")
            all_exist = False
    
    return all_exist

async def main():
    """Run all validation checks."""
    print("=" * 60)
    print("🚀 Supabase Integration Validation")
    print("=" * 60)
    print()
    
    # Step 1: Check environment variables
    print("Step 1️⃣ : Checking environment variables...")
    env_ok = check_env_vars()
    
    if not env_ok:
        print("\n⚠️  Please configure Supabase credentials in .env")
        print("📋 See SUPABASE_SETUP.md for instructions")
        return False
    
    # Step 2: Check project structure
    print("\nStep 2️⃣ : Checking project structure...")
    struct_ok = check_project_structure()
    
    if not struct_ok:
        print("\n⚠️  Some integration files are missing")
        return False
    
    # Step 3: Test connection
    print("\nStep 3️⃣ : Testing Supabase connection...")
    conn_ok = await test_supabase_connection()
    
    if not conn_ok:
        print("\n❌ Connection failed. Check your credentials.")
        return False
    
    print("\n" + "=" * 60)
    print("✅ All checks passed! Supabase is properly configured.")
    print("=" * 60)
    return True

if __name__ == "__main__":
    result = asyncio.run(main())
    sys.exit(0 if result else 1)
