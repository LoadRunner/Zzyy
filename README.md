# 街机乐园 · 小游戏系统

前后端分离的学习型小游戏平台：注册登录、四款在线小游戏、得分记录与排行榜。

## 项目结构

```
zzyy/
├── backend/          # NestJS + Prisma + PostgreSQL + Redis
├── frontend/         # Vue3 + Pinia + Vue Router + Axios
├── docker-compose.yml
└── 需求文档.md
```

## 功能概览

- 用户注册 / 登录（JWT）
- 游戏大厅：2048、消消乐、贪吃蛇、记忆翻牌
- 对局结束提交得分
- 各游戏独立排行榜（Redis 缓存 60 秒）

## 快速开始

### 1. 启动数据库

```bash
docker compose up -d
```

### 2. 后端

```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run start:dev
```

API 地址：`http://localhost:3000/api`

### 3. 前端

```bash
cd frontend
npm install
npm run dev
```

访问：`http://localhost:5173`

## 环境变量（backend/.env）

| 变量 | 说明 |
|------|------|
| DATABASE_URL | PostgreSQL 连接串 |
| JWT_SECRET | JWT 签名密钥 |
| REDIS_URL | Redis 连接 |
| CORS_ORIGIN | 前端地址，默认 http://localhost:5173 |
| ALLOW_PASSWORD_RESET | 是否开放用户名 + 邮箱重置密码，本地可为 true，生产建议 false |

## 云服务器部署

当前项目支持在一台云服务器上通过 Docker Compose 部署 PostgreSQL、Redis、NestJS 后端和 Nginx。前端由 Nginx 托管 `frontend/dist`，接口请求通过 `/api` 反向代理到后端。

### 1. 服务器准备

推荐使用 Ubuntu 22.04/24.04，最低 2C2G。云服务器安全组只开放：

- `22`：SSH 登录。
- `80`：HTTP 访问。

不要向公网开放 `5432`、`6379`、`3000`。

服务器安装 Docker、Docker Compose 和 Git 后，创建部署目录：

```bash
sudo mkdir -p /opt/zzyy
sudo chown -R "$USER:$USER" /opt/zzyy
cd /opt/zzyy
```

### 2. 准备生产环境变量

将代码拉取或上传到 `/opt/zzyy` 后，复制生产环境模板：

```bash
cp .env.production.example .env
```

编辑 `.env`，至少替换：

- `POSTGRES_PASSWORD`：强数据库密码。
- `JWT_SECRET`：长随机字符串。
- `CORS_ORIGIN`：例如 `http://服务器公网IP`。
- `ALLOW_PASSWORD_RESET`：生产建议保持 `false`，避免弱身份确认的重置密码接口对外开放。

### 3. 构建前端

```bash
cd frontend
npm ci
npm run build
cd ..
```

Nginx 会读取 `frontend/dist`。Vue Router 使用 history 模式，已在 `deploy/nginx/default.conf` 中配置刷新回退到 `index.html`。

### 4. 启动生产服务

```bash
docker compose --profile prod up -d --build
```

首次部署需要初始化数据库结构。当前项目还没有提交 Prisma migrations，短期可执行：

```bash
docker compose --profile prod exec backend npx prisma db push
```

更正式的生产流程应先生成并提交 `backend/prisma/migrations`，之后上线改用：

```bash
docker compose --profile prod exec backend npx prisma migrate deploy
```

### 5. 验收

访问并检查：

- `http://服务器公网IP/`
- `http://服务器公网IP/login`
- `http://服务器公网IP/api/games`

然后完成注册、登录、提交分数、排行榜刷新验证。直接刷新 `/login`、`/game/:id`、`/leaderboard/:id` 不应出现 404。

### 6. 运维命令

查看服务状态：

```bash
docker compose --profile prod ps
```

查看日志：

```bash
docker compose --profile prod logs -f backend nginx postgres redis
```

备份数据库：

```bash
docker compose exec postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup.sql
```

更新发布：

```bash
git pull
cd frontend && npm ci && npm run build && cd ..
docker compose --profile prod up -d --build
docker compose --profile prod exec backend npx prisma db push
```

后续购买域名后，将 DNS A 记录指向服务器公网 IP，更新 `CORS_ORIGIN`，再为 Nginx 配置 HTTPS。

## API 摘要

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| GET | /api/auth/me | 当前用户（需 Token） |
| GET | /api/games | 游戏列表 |
| POST | /api/scores | 提交得分（需 Token） |
| GET | /api/scores/leaderboard/:gameId | 排行榜 |
| GET | /api/scores/me | 我的各游戏最高分 |

## 技术栈

- **后端**：NestJS、Prisma、PostgreSQL、Redis、bcrypt、JWT
- **前端**：Vue 3、Pinia、Vue Router、Axios
- **部署**：Docker Compose、Nginx 反向代理

## 后续扩展

- 单元测试与 E2E
- CI/CD 流水线
