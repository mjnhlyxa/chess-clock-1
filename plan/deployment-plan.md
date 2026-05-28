# Chess Clock — Deployment Plan

> **C4 Level**: 2+3 — Deployment & Infrastructure

## 1. Monorepo Structure

```
chess-clock/
├── apps/
│   ├── web/                 # Next.js 14 frontend
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── hooks/
│   │   └── package.json
│   └── api/                 # FastAPI backend
│       ├── routers/
│       ├── models/
│       ├── services/
│       ├── schemas/
│       ├── db/
│       ├── main.py
│       └── requirements.txt
├── package.json             # Bun workspace root
├── bun.lockb
├── vercel.json              # Vercel config (web)
├── api/                     # Vercel Python functions
│   ├── [roomId].py          # WSgi entry for FastAPI
│   └── vercel.json          # Vercel config (api)
├── .env.example
└── README.md
```

## 2. Deployment Targets

| Environment | Platform | URL |
|------------|----------|-----|
| Production Frontend | Vercel | chess-clock.vercel.app |
| Production Backend | Vercel (Python) | chess-clock-api.vercel.app |
| Database | MongoDB Atlas | 10.60.184.61:27017 |

## 3. Vercel Configuration

### 3.1 Frontend (apps/web)
```json
// vercel.json (apps/web/vercel.json)
{
  "buildCommand": "cd apps/web && npm install && npm run build",
  "outputDirectory": "apps/web/.next",
  "framework": "nextjs",
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://chess-clock-api.vercel.app/:path*" }
  ]
}
```

### 3.2 Backend (apps/api)
```json
// vercel.json (apps/api/vercel.json)
{
  "buildCommand": "cd apps/api && pip install -r requirements.txt",
  "devCommand": "cd apps/api && uvicorn main:app --reload",
  "framework": null,
  "routes": [
    { "src": "/(.*)", "dest": "main.py" }
  ]
}
```

## 4. Environment Variables

### 4.1 Frontend (.env)
```
NEXT_PUBLIC_API_URL=https://chess-clock-api.vercel.app
NEXT_PUBLIC_WS_URL=wss://chess-clock-api.vercel.app
```

### 4.2 Backend (.env)
```
MONGODB_URL=mongodb://10.60.184.61:27017
MONGODB_DB=chess_clock
CORS_ORIGIN=https://chess-clock.vercel.app
```

## 5. MongoDB Atlas Setup

### 5.1 Connection
- Host: 10.60.184.61
- Port: 27017
- Database: chess_clock
- Connection: Direct (not Atlas proxy)

### 5.2 Network Access
- Whitelist IP: 0.0.0.0/0 (for Vercel)
- Future: Vercel outgoing IPs

### 5.3 Collections (auto-created on first write)
- games
- rooms
- tournaments
- players

## 6. CI/CD Pipeline

```
GitHub Push (main)
       │
       ▼
  GitHub Actions
  ┌─────────────┐
  │ lint         │──► Fail ──► Notify
  │ type-check   │──► Fail ──► Notify
  │ test         │──► Fail ──► Notify
  │ build        │──► Fail ──► Notify
  └──────┬──────┘
         │ Pass
         ▼
  Vercel Deploy
  ┌─────────────┐
  │ Deploy Web  │──► Notify on URL
  │ Deploy API  │──► Notify on URL
  └─────────────┘
```

## 7. GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Type check
        run: bun run type-check

      - name: Lint
        run: bun run lint

      - name: Test
        run: bun test

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

## 8. Local Development

```bash
# Clone
git clone https://github.com/mjnhlyxa/chess-clock
cd chess-clock

# Install bun
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Start web (Next.js)
bun --filter web dev

# Start api (FastAPI) in another terminal
cd apps/api
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## 9. Rollback Strategy

1. Vercel dashboard → Deployments → previous working deployment → "Promote"
2. MongoDB: point-in-time recovery if data corruption
3. GitHub: revert commit to trigger redeploy

## 10. Monitoring

- Vercel Analytics (built-in)
- MongoDB Atlas monitoring dashboard
- Client-side error tracking: Sentry (optional)
- Uptime monitoring: Vercel (built-in)
