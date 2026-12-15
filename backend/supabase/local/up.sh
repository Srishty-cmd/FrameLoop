#!/bin/sh
# Starts the local Supabase-compatible stack and applies the one-time auth role password fix.
cd "$(dirname "$0")" && docker compose up -d db && \
until docker exec -e PGPASSWORD=postgres frameloop-local-db-1 psql -h localhost -U supabase_admin -d postgres -c "ALTER ROLE supabase_auth_admin WITH PASSWORD 'postgres'" >/dev/null 2>&1; do sleep 2; done && \
docker compose up -d && docker compose restart auth gateway
