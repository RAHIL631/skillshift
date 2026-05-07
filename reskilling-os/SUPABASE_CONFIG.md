# Supabase Configuration Checklist

This document guides you through connecting the reskilling-os project to Supabase.

## 🎯 Quick Start

### 1. Get Your Credentials (5 minutes)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select project: **`gefqdkwdogjzuijkxxzf`**
3. Click **Settings** → **API**
4. Copy these values:

| Variable | Where to Find |
|----------|----------------|
| `SUPABASE_URL` | Under "Project URL" |
| `SUPABASE_ANON_KEY` | Under "anon public" key |
| `SUPABASE_SERVICE_ROLE_KEY` | Under "service_role secret" key |

5. For database: Click **Settings** → **Database**
   - Copy the full connection string as `DATABASE_URL`
   - Format: `postgres://postgres.[username]:[password]@gefqdkwdogjzuijkxxzf.supabase.co:6543/postgres`

### 2. Update Your Environment (2 minutes)

Edit `.env` and replace placeholders:

```env
SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
SUPABASE_ANON_KEY=<PASTE_YOUR_ANON_KEY_HERE>
SUPABASE_SERVICE_ROLE_KEY=<PASTE_YOUR_SERVICE_ROLE_KEY_HERE>
DATABASE_URL=postgres://postgres.[username]:[password]@gefqdkwdogjzuijkxxzf.supabase.co:6543/postgres

VITE_SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
VITE_SUPABASE_ANON_KEY=<PASTE_YOUR_ANON_KEY_HERE>
```

### 3. Validate Configuration (1 minute)

```bash
# Test environment variables
python scripts/validate-supabase.py

# Or manually test Python connection
python -c "from shared.supabase.client import get_supabase_client; client = get_supabase_client(); print('✅ Connected!')"
```

## 📊 Service Integration Checklist

### Backend Services

#### auth-service
- [ ] Connect to Supabase Auth for JWT validation
- [ ] Run migrations: `cd services/auth-service && alembic upgrade head`
- [ ] Update `SUPABASE_SERVICE_ROLE_KEY` for server-side operations
- [ ] Test auth endpoint: `curl http://localhost:8000/health`

#### job-matcher
- [ ] Run migrations: `cd services/job-matcher && alembic upgrade head`
- [ ] Verify job table schema matches Supabase
- [ ] Test matcher endpoint: `curl http://localhost:8006/health`

#### skills-assessment
- [ ] Run migrations: `cd services/skills-assessment && alembic upgrade head`
- [ ] Sync skill definitions to Supabase
- [ ] Test assessment endpoint: `curl http://localhost:8001/health`

#### ai-risk-scorer
- [ ] Run migrations: `cd services/ai-risk-scorer && alembic upgrade head`
- [ ] Configure AI model endpoints
- [ ] Test scorer endpoint: `curl http://localhost:8002/health`

### Frontend Services

#### worker-portal
- [ ] Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in browser
- [ ] Test: Open DevTools → Console, should show successful Supabase initialization
- [ ] Test auth flow: Sign up and sign in
- [ ] Test data fetch: Verify tables load from Supabase

#### employer-dashboard
- [ ] Verify Supabase client initialization
- [ ] Test dashboard loads data
- [ ] Test: `curl http://localhost:3001/health`

## 🔐 Security Configuration

### Row-Level Security (RLS)
Check Supabase Dashboard → **Authentication** → **Policies**:

- [ ] Policies configured for each table
- [ ] Users can only access their own data
- [ ] Admin users have elevated permissions

### Environment Secrets
- [ ] `.env` is in `.gitignore`
- [ ] No credentials in git history
- [ ] `SUPABASE_SERVICE_ROLE_KEY` never exposed to frontend
- [ ] Only `SUPABASE_ANON_KEY` used in `VITE_*` variables

### API Security
- [ ] CORS configured in Supabase settings
- [ ] Rate limiting enabled
- [ ] JWT expiration set appropriately (e.g., 1 hour)

## 🚀 Deployment Checklist

### Before Going to Production

- [ ] Test in staging environment first
- [ ] Update production Supabase project credentials
- [ ] Run database migrations in production
- [ ] Configure automatic backups in Supabase
- [ ] Enable database encryption
- [ ] Set up monitoring alerts in Supabase
- [ ] Test failover/recovery procedures
- [ ] Document all environment variables for team

### Monitoring & Alerts

In Supabase Dashboard:
- [ ] Enable real-time monitoring
- [ ] Set up alerts for:
  - High query latency
  - Failed authentication attempts
  - Storage quota warnings
  - Connection limit warnings

## 🧪 Testing Procedures

### Connection Test
```python
python scripts/validate-supabase.py
```

### Health Check Test
```bash
# After services are running
curl http://localhost:8000/health    # auth-service
curl http://localhost:8001/health    # skills-assessment
curl http://localhost:8002/health    # ai-risk-scorer
```

### Authentication Test
```bash
# Sign up new user
curl -X POST http://localhost:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!"
  }'

# Get JWT token
TOKEN=$(curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!"
  }' | jq -r '.access_token')

# Use token to access protected endpoint
curl http://localhost:8000/users/me \
  -H "Authorization: Bearer $TOKEN"
```

### Database Test
```python
from shared.supabase.client import get_supabase_client

client = get_supabase_client()

# Test select
result = client.table('users').select('*').limit(1).execute()
print(f"Found {len(result.data)} users")

# Test insert (if RLS allows)
new_user = client.table('users').insert({
    'email': 'test@example.com',
    'name': 'Test User'
}).execute()
print(f"Created user: {new_user.data}")
```

## 🐛 Troubleshooting

### "Connection refused" error
- ✅ Check `SUPABASE_URL` is correct
- ✅ Verify internet connection
- ✅ Check firewall rules

### "Authentication failed" error
- ✅ Verify `SUPABASE_SERVICE_ROLE_KEY` (not anon key)
- ✅ Check credentials aren't expired
- ✅ Regenerate keys if needed in Supabase dashboard

### "No schema" error
- ✅ Run migrations: `alembic upgrade head`
- ✅ Check schema name in Supabase (should be public)
- ✅ Verify tables exist in Supabase dashboard

### "RLS violation" error
- ✅ Check RLS policies in Supabase dashboard
- ✅ Verify JWT claims match policy conditions
- ✅ Test with `service_role` key (bypasses RLS for testing)

### Frontend can't connect
- ✅ Check `VITE_SUPABASE_URL` is correct
- ✅ Verify `VITE_SUPABASE_ANON_KEY` is set
- ✅ Check browser console for errors
- ✅ Verify CORS is configured in Supabase

## 📚 Resources

- [Supabase Official Docs](https://supabase.com/docs)
- [Supabase Python SDK](https://github.com/supabase/supabase-py)
- [Supabase JavaScript SDK](https://supabase.com/docs/reference/javascript)
- [Project README](./README.md)
- [Setup Guide](./SUPABASE_SETUP.md)
- [Launch Checklist](./LAUNCH_CHECKLIST.md)

## ✅ Verification Checklist

Use this checklist after completing the above steps:

- [ ] All environment variables set in `.env`
- [ ] `python scripts/validate-supabase.py` passes
- [ ] All service health checks return 200
- [ ] Frontend loads Supabase data
- [ ] Authentication flow works end-to-end
- [ ] Database migrations applied
- [ ] Team has access to Supabase dashboard
- [ ] Monitoring and alerts configured
- [ ] Backups are configured
- [ ] Documentation is up-to-date

---

**Last Updated**: March 12, 2026
**Project Reference**: `gefqdkwdogjzuijkxxzf`
**MCP Server**: `https://mcp.supabase.com/mcp?project_ref=gefqdkwdogjzuijkxxzf`
