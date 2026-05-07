# 🚀 Workforce Reskilling OS: Launch Checklist

Ensure every item is checked before promoting to production (`v1.0.0`).

## 🛠️ Pre-launch Technical

### Supabase Configuration
- [ ] **Supabase Project**: Connected to project `gefqdkwdogjzuijkxxzf`
- [ ] **Environment Variables**: All Supabase credentials in `.env` (URL, anon key, service role key)
- [ ] **Database Connection**: `DATABASE_URL` verified and connection tested
- [ ] **Auth Configuration**: JWT secret matches Supabase settings
- [ ] **Validation Script**: `python scripts/validate-supabase.py` returns all checks passed

### Infrastructure & Health
- [ ] **Health Checks**: All 8 services returning `200 OK` on `/health`.
- [ ] **Migrations**: All database migrations applied (`alembic upgrade head`).
- [ ] **Kafka Connectivity**: All topics created and consumers correctly subscribed.
- [ ] **Redis Performance**: Cache hit rate > 70% and memory usage within limits.

### Security & Hardening
- [ ] **Secrets Management**: No test keys or hardcoded secrets in production configs.
- [ ] **SSL/TLS**: Valid certificates configured for all ingress domains.
- [ ] **Rate Limiting**: Verified `429 Too Many Requests` after threshold (Auth & AI routes).
- [ ] **CORS**: Correct origin whitelisting (No wildcards).
- [ ] **HSTS/CSP**: Security headers verified via `curl -I` or tool like Observatory.

### Billing & Integrations
- [ ] **Stripe Webhooks**: Webhook endpoint verified and signature checking active.
- [ ] **Payment Flow**: Successful end-to-end test with test cards.
- [ ] **LinkedIn OAuth**: Production Client IDs configured and callback URLs verified.

### Observability & Reliability
- [ ] **Monitoring**: All Prometheus scrape targets are `UP`.
- [ ] **Alerting**: Tested by triggering a simulated 5xx spike; confirmed Slack/Email alert received.
- [ ] **Backups**: Automated daily DB backups configured and restoration tested.
- [ ] **Load Test**: Platform handled 100 concurrent users without latency degradation.

## 💼 Pre-launch Business

### Compliance & Legal
- [ ] **Live Documentation**: Privacy Policy and Terms of Service pages accessible.
- [ ] **GDPR/CCPA**: Data deletion and export functionality verified.
- [ ] **SEO**: Meta tags, robots.txt, and sitemap.xml validated for all public pages.

### User Experience
- [ ] **Email Delivery**: SPF, DKIM, DMARC configured; test emails delivered to Inbox (not Spam).
- [ ] **Analytics**: Event data flowing correctly to ClickHouse/Mixpanel.
- [ ] **Intercom/Support**: Support widget or email handling active and tested.
- [ ] **Beta Feedback**: Closing feedback loops with the first 5 beta participants.

### Operations
- [ ] **On-call Rotation**: Team on-call schedule established.
- [ ] **Incident Response**: Runbook documentation accessible to all engineers on rotation.

---
**Approved for Launch by:** ____________________ **Date:** __________
