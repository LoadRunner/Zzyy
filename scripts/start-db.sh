#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "[1/3] 启动 PostgreSQL 与 Redis..."
docker compose up -d

echo "[2/3] 等待数据库就绪..."
sleep 5

echo "[3/3] 同步表结构..."
cd backend && npx prisma db push

echo ""
echo "数据库已就绪！"
echo "  PostgreSQL: localhost:5432 (zzyy/zzyy)"
echo "  Redis:      localhost:6379"
