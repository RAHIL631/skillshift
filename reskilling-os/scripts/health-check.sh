#!/usr/bin/env bash
# ============================================================
# health-check.sh - Verify all reskilling-os services are healthy
# Usage: bash scripts/health-check.sh
# ============================================================
set -euo pipefail

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

PASS=0
FAIL=0

check() {
  local name="$1"
  local url="$2"
  local response
  local http_code

  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$url" 2>/dev/null || echo "000")

  if [ "$http_code" = "200" ]; then
    printf "${GREEN}  ✓ %-25s %s${NC}\n" "$name" "$url"
    ((PASS++))
  else
    printf "${RED}  ✗ %-25s %s  [HTTP $http_code]${NC}\n" "$name" "$url"
    ((FAIL++))
  fi
}

echo ""
echo -e "${CYAN}══════════════════════════════════════════════════════${NC}"
echo -e "${CYAN}      reskilling-os Health Check                      ${NC}"
echo -e "${CYAN}══════════════════════════════════════════════════════${NC}"
echo ""

echo -e "${YELLOW}Microservices:${NC}"
check "skills-assessment"  "http://localhost:8001/health"
check "ai-risk-scorer"     "http://localhost:8002/health"
check "path-generator"     "http://localhost:8003/health"
check "content-delivery"   "http://localhost:8004/health"
check "cert-engine"        "http://localhost:8005/health"
check "job-matcher"        "http://localhost:8006/health"
check "notifications"      "http://localhost:8007/health"
check "analytics"          "http://localhost:8008/health"

echo ""
echo -e "${YELLOW}Infrastructure:${NC}"
check "Kong Gateway"       "http://localhost:8000"
check "Redis"              "http://localhost:6379" 2>/dev/null || {
  # Redis doesn't speak HTTP — check with docker exec
  if docker exec reskilling-redis redis-cli ping 2>/dev/null | grep -q PONG; then
    printf "${GREEN}  ✓ %-25s %s${NC}\n" "Redis" "tcp://localhost:6379"
    ((PASS++))
  else
    printf "${YELLOW}  ⚠ %-25s Cannot verify via HTTP${NC}\n" "Redis"
  fi
}
check "Elasticsearch"      "http://localhost:9200/_cluster/health"

echo ""
echo -e "${CYAN}══════════════════════════════════════════════════════${NC}"
echo -e "  Results: ${GREEN}${PASS} passed${NC} / ${RED}${FAIL} failed${NC}"
echo -e "${CYAN}══════════════════════════════════════════════════════${NC}"
echo ""

if [ "$FAIL" -gt 0 ]; then
  echo -e "${YELLOW}  Some services are not healthy. Troubleshooting tips:${NC}"
  echo "    • Make sure Docker is running"
  echo "    • Run: cd infrastructure && docker-compose up -d"
  echo "    • Check logs: docker-compose logs -f <service-name>"
  exit 1
else
  echo -e "${GREEN}  All services are healthy! 🎉${NC}"
  echo ""
fi
