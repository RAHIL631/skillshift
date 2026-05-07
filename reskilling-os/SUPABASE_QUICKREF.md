# 🚀 Supabase Quick Reference

## Project Info
- **Project ID**: `gefqdkwdogjzuijkxxzf`
- **MCP Endpoint**: `https://mcp.supabase.com/mcp?project_ref=gefqdkwdogjzuijkxxzf`
- **Region**: Check Supabase Dashboard

## Required Environment Variables

```env
# Core Supabase
SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
SUPABASE_ANON_KEY=<your-key>
SUPABASE_SERVICE_ROLE_KEY=<your-key>
DATABASE_URL=postgres://postgres.[user]:[pass]@gefqdkwdogjzuijkxxzf.supabase.co:6543/postgres

# Frontend
VITE_SUPABASE_URL=https://gefqdkwdogjzuijkxxzf.supabase.co
VITE_SUPABASE_ANON_KEY=<your-key>
```

## Commands

### Validate Setup
```bash
python scripts/validate-supabase.py
```

### Test Python Connection
```python
python -c "from shared.supabase.client import get_supabase_client; print(get_supabase_client())"
```

### Run Migrations
```bash
cd services/auth-service && alembic upgrade head
cd ../job-matcher && alembic upgrade head
# ... repeat for other services
```

### Check Service Health
```bash
curl http://localhost:8000/health    # auth-service
curl http://localhost:8001/health    # skills-assessment
curl http://localhost:8002/health    # ai-risk-scorer
curl http://localhost:8006/health    # job-matcher
```

## Files to Know

| File | Purpose |
|------|---------|
| `mcp.json` | MCP server configuration |
| `.env` | Your credentials (don't commit!) |
| `shared/supabase/client.py` | Python client setup |
| `shared/supabase/auth.py` | FastAPI auth middleware |
| `services/worker-portal/src/lib/supabase.ts` | TypeScript client |
| `scripts/validate-supabase.py` | Connection validator |

## Getting Credentials

1. Visit: https://app.supabase.com
2. Select: `gefqdkwdogjzuijkxxzf`
3. Go to: **Settings → API**
4. Copy:
   - Project URL → `SUPABASE_URL`
   - anon public → `SUPABASE_ANON_KEY`
   - service_role secret → `SUPABASE_SERVICE_ROLE_KEY`
5. Database credentials: **Settings → Database**

## Common Issues

| Issue | Solution |
|-------|----------|
| "Connection refused" | Check URL and internet connection |
| "Auth failed" | Verify service_role_key (not anon key) |
| "No schema" | Run `alembic upgrade head` |
| "RLS violation" | Check policies in Supabase dashboard |
| Frontend can't connect | Verify `VITE_*` env vars and CORS |

## Key Security Rules

⚠️ **Do NOT**:
- Commit `.env` file
- Use service_role key in frontend
- Expose credentials in git history
- Share API keys in chat/email

✅ **Do**:
- Keep service_role key server-side only
- Use anon key in frontend (`VITE_*` vars)
- Regenerate keys if compromised
- Rotate credentials regularly

## Documentation

- **Setup Guide**: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- **Config Checklist**: [SUPABASE_CONFIG.md](./SUPABASE_CONFIG.md)
- **Integration Summary**: [SUPABASE_INTEGRATION_SUMMARY.md](./SUPABASE_INTEGRATION_SUMMARY.md)
- **This Card**: [SUPABASE_QUICKREF.md](./SUPABASE_QUICKREF.md)

## Support

For detailed help, see:
1. [SUPABASE_CONFIG.md](./SUPABASE_CONFIG.md) - Troubleshooting section
2. [Supabase Docs](https://supabase.com/docs)
3. Service logs: `docker logs <service-name>`

---

**Setup Status**: ✅ Ready for configuration  
**Last Updated**: March 12, 2026
