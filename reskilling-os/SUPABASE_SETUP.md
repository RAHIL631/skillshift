# Supabase Integration Guide

This project is connected to Supabase for authentication, database, and real-time capabilities.

## Project Reference
- **Project ID**: `gefqdkwdogjzuijkxxzf`
- **MCP Server**: `https://mcp.supabase.com/mcp?project_ref=gefqdkwdogjzuijkxxzf`

## Environment Setup

The following environment variables are required and must be set in `.env`:

```env
# Supabase API Configuration
SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Database Connection
DATABASE_URL=postgres://postgres.[username]:[password]@gefqdkwdogjzuijkxxzf.supabase.co:6543/postgres

# Frontend
VITE_SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

## Getting Your Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select the project: `gefqdkwdogjzuijkxxzf`
3. Navigate to **Settings → API**
4. Copy the following:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY` and `VITE_SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

5. For database credentials, go to **Settings → Database**:
   - Connection string shows: `postgres://postgres.[username]:[password]@...`

## Project Structure

```
shared/supabase/
├── client.py          # Python client initialization
└── auth.py            # FastAPI authentication middleware

services/worker-portal/src/lib/
└── supabase.ts        # TypeScript client initialization
```

## Client Usage

### Python Backend
```python
from shared.supabase.client import get_supabase_client, get_auth_client

# Get Supabase client
supabase = get_supabase_client()

# Access specific services
auth_client = get_auth_client()
```

### TypeScript Frontend
```typescript
import { supabase } from '@/lib/supabase'

// Use Supabase client
const { data, error } = await supabase
  .from('table_name')
  .select('*')
```

## Features Enabled

- ✅ **Authentication**: User sign-up, login via Supabase Auth
- ✅ **Database**: Postgres with Row-Level Security (RLS)
- ✅ **Real-time**: Subscriptions to table changes
- ✅ **Storage**: File uploads and management
- ✅ **Edge Functions**: Serverless functions (if needed)
- ✅ **Vector Search**: pgvector extension for AI features

## Service Integration

All services use Supabase for:
- **auth-service**: User authentication and JWT validation
- **worker-portal**: User data and profile management
- **analytics**: Event tracking and metrics
- **job-matcher**: Job data and matching logic
- **skills-assessment**: Skills data storage

## Troubleshooting

### Connection Issues
- Verify firewall allows Supabase IP range
- Check `DATABASE_URL` format
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is set (not anon key)

### Auth Issues
- Verify JWT secret matches Supabase settings
- Check token expiration
- Confirm auth headers are in format: `Authorization: Bearer <token>`

### Schema Issues
- Migrations are handled in `services/*/migrations/`
- Run: `alembic upgrade head` in each service
- Check RLS policies in Supabase dashboard

## Documentation Links

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Python SDK](https://github.com/supabase/supabase-py)
- [Supabase JS SDK](https://supabase.com/docs/reference/javascript)
- [MCP Supabase Plugin](https://mcp.supabase.com/mcp)

## Next Steps

1. ✅ Add credentials to `.env`
2. ✅ Test connection: `python -c "from shared.supabase.client import get_supabase_client; print(get_supabase_client())"`
3. ✅ Run migrations: `alembic upgrade head` in each service
4. ✅ Start services: `docker-compose up`
5. ✅ Verify frontend connects: Check browser console for Supabase client initialization
