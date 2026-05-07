#!/bin/bash
# Script to validate and test Supabase connection

set -e

echo "🔍 Checking Supabase configuration..."

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    echo "📝 Please create .env from .env.example and add your Supabase credentials"
    exit 1
fi

# Check for required variables
check_var() {
    if ! grep -q "^$1=" .env; then
        echo "❌ Missing: $1"
        return 1
    else
        echo "✅ Found: $1"
        return 0
    fi
}

echo ""
echo "Checking required Supabase environment variables:"
MISSING=0

check_var "SUPABASE_URL" || MISSING=1
check_var "SUPABASE_ANON_KEY" || MISSING=1
check_var "SUPABASE_SERVICE_ROLE_KEY" || MISSING=1
check_var "DATABASE_URL" || MISSING=1
check_var "VITE_SUPABASE_URL" || MISSING=1
check_var "VITE_SUPABASE_ANON_KEY" || MISSING=1

if [ $MISSING -eq 1 ]; then
    echo ""
    echo "⚠️  Some variables are missing or have placeholder values."
    echo "📋 Steps to fix:"
    echo "1. Go to https://app.supabase.com"
    echo "2. Select project: gefqdkwdogjzuijkxxzf"
    echo "3. Go to Settings → API"
    echo "4. Copy your credentials to .env"
    exit 1
fi

echo ""
echo "✅ All environment variables configured!"
echo ""
echo "📝 Next steps:"
echo "1. cd services/auth-service && pip install -r requirements.txt && alembic upgrade head"
echo "2. cd ../job-matcher && pip install -r requirements.txt && alembic upgrade head"
echo "3. docker-compose up -d"
echo "4. Check Supabase dashboard for new tables and migrations"
echo ""
echo "💡 To test the connection:"
echo "   python -c \"from shared.supabase.client import get_supabase_client; client = get_supabase_client(); print('✅ Connection successful!')\""
