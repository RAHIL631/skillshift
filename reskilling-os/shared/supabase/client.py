import os
from supabase import create_client, Client
from functools import lru_cache

@lru_cache()
def get_supabase_client() -> Client:
    """
    Returns a shared Supabase client instance.
    Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (for server-side ops).
    """
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    
    if not url or not key:
        raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")
        
    return create_client(url, key)

def get_auth_client():
    """Wrapper to access Supabase Auth specifically."""
    return get_supabase_client().auth
