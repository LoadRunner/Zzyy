@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo [1/3] 启动 PostgreSQL 与 Redis 容器...
docker compose up -d
if errorlevel 1 (
  echo.
  echo 失败：请确认 Docker Desktop 已安装并已启动（托盘图标为运行状态）。
  pause
  exit /b 1
)
echo.
echo [2/3] 等待数据库就绪...
timeout /t 5 /nobreak >nul
echo.
echo [3/3] 同步数据库表结构...
cd backend
call npx prisma db push
if errorlevel 1 (
  echo Prisma 同步失败，请检查 backend\.env 中的 DATABASE_URL
  pause
  exit /b 1
)
echo.
echo 数据库已就绪！
echo   PostgreSQL: localhost:5432  用户/库/密码均为 zzyy
echo   Redis:      localhost:6379
pause
