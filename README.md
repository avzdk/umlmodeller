# UMLModeller

Minimal full-stack bootstrap projekt med FastAPI backend, React 19 frontend og SQLite database.

## 🏗️ Arkitektur

- **Backend**: FastAPI + SQLModel + Python 3.13+
- **Frontend**: React 19 + TypeScript + Vite
- **Database**: SQLite (fil-baseret)
- **Dev**: Native (uv + npm + VS Code tasks)
- **QA/Prod**: Docker Compose

## 📁 Struktur

```
umlmodeller/
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── main.py           # FastAPI app, CORS, routers
│   │   ├── config.py         # Settings (pydantic-settings)
│   │   ├── db.py             # SQLModel engine, session dependency
│   │   ├── models.py         # Item model
│   │   └── routers/
│   │       ├── health.py     # GET /api/health (DB check)
│   │       └── items.py      # GET/POST /api/items
│   ├── data/                 # SQLite database (gitignored)
│   ├── .env                  # Backend config (gitignored)
│   ├── .env.example
│   ├── pyproject.toml
│   └── Dockerfile
├── frontend/          # React SPA
│   ├── src/
│   │   ├── App.tsx           # Main component (health + items UI)
│   │   ├── api.ts            # API client
│   │   └── main.tsx
│   ├── vite.config.ts        # Dev proxy: /api → backend:8000
│   ├── package.json
│   └── Dockerfile
├── deploy/            # QA/Prod deployment
│   ├── docker-compose.yml    # Backend + frontend + volume
│   ├── nginx.conf            # Frontend nginx config
│   └── .env.example
├── .vscode/
│   ├── tasks.json            # dev:all compound task
│   └── launch.json           # Debug Full Stack
├── .gitignore
└── README.md
```

## 🚀 Kom i gang (Development)

### Forudsætninger

- **Python 3.13+** (installeret på `C:\Users\alve\AppData\Local\Programs\Python\Python313\python.exe`)
- **Node.js 18+** (npm skal være tilgængelig i PATH)
- **uv** (Python package manager) — installer med: `pip install uv`

### 1. Backend setup

```powershell
cd backend
uv sync
```

Opret `.env`-fil (eller brug `.env.example`):
```env
DATABASE_URL=sqlite:///./data/app.db
CORS_ORIGINS=["http://localhost:5173"]
```

### 2. Frontend setup

```powershell
cd frontend
npm install
```

### 3. Kør development-miljø

#### Option A: VS Code tasks (anbefalet)

1. Åbn workspace i VS Code
2. `Ctrl+Shift+P` → "Tasks: Run Task" → **`dev:all`**
3. Backend kører på `http://localhost:8000` (docs: `/docs`)
4. Frontend kører på `http://localhost:5173`

Frontend proxier `/api`-kald til backend via Vite, så CORS ikke er et problem.

#### Option B: Manuelt i separate terminaler

**Terminal 1 (backend):**
```powershell
cd backend
uv run python -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 (frontend):**
```powershell
cd frontend
npm run dev
```

### 4. Debug i VS Code

1. Tryk `F5` → vælg **"Debug Full Stack"**
2. Sætter breakpoints i både Python (backend) og TypeScript (frontend)
3. Backend debugger starter uvicorn, Chrome launcher åbner frontend

## 🐳 QA/Production (Docker)

### Forudsætninger

- **Docker** og **Docker Compose**

### Deploy

```powershell
# 1. Opret prod .env-fil
cp deploy/.env.example deploy/.env

# 2. Rediger deploy/.env efter behov
# DATABASE_URL=sqlite:////app/data/app.db
# CORS_ORIGINS=[]

# 3. Start services
docker compose -f deploy/docker-compose.yml up -d --build

# 4. Tjek status
docker compose -f deploy/docker-compose.yml ps

# 5. Se logs
docker compose -f deploy/docker-compose.yml logs -f
```

### Services

- **Backend**: `http://localhost:8000`
- **Frontend**: `http://localhost` (port 80)
- **SQLite data**: Persistent i named volume `sqlite-data`

Frontend's nginx proxier `/api`-requests til backend, så CORS ikke er nødvendigt.

### Stop services

```powershell
docker compose -f deploy/docker-compose.yml down

# Med volume-sletning (sletter database!)
docker compose -f deploy/docker-compose.yml down -v
```

## 🧪 Test endpoints

### Health check
```powershell
curl http://localhost:8000/api/health
# Dev: ^^^ hvis backend kører direkte

curl http://localhost/api/health
# QA/Prod: ^^^ hvis via Docker Compose
```

### Create item
```powershell
curl -X POST http://localhost:8000/api/items `
  -H "Content-Type: application/json" `
  -d '{"name": "Test Item"}'
```

### List items
```powershell
curl http://localhost:8000/api/items
```

## 📝 API Documentation

Når backend kører, besøg:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## 🛠️ Udvikling

### Backend struktur

- **`app/main.py`**: FastAPI app, CORS, router registration, startup init
- **`app/config.py`**: Settings (DATABASE_URL, CORS_ORIGINS fra `.env`)
- **`app/db.py`**: SQLModel engine, `get_session()` dependency, `init_db()`
- **`app/models.py`**: `Item` model (id, name, created_at)
- **`app/routers/health.py`**: Health endpoint med DB check (returnerer 503 ved fejl)
- **`app/routers/items.py`**: GET/POST endpoints for items

### Frontend struktur

- **`src/App.tsx`**: Main component (health badge + items list + add form)
- **`src/api.ts`**: API client functions (getHealth, getItems, createItem)
- **`vite.config.ts`**: Dev proxy config (`/api` → `http://localhost:8000`)

### Database

SQLite-filen oprettes automatisk ved første opstart i `backend/data/app.db`.

**Vigtigt**: `backend/data/` er gitignored — database-filer committes ikke.

For prod (Docker): Database persisteres i named volume `sqlite-data`.

## 🧹 Ryd op

### Dev
```powershell
# Slet backend database
Remove-Item backend/data/*.db

# Slet node_modules
Remove-Item -Recurse frontend/node_modules

# Slet Python venv
Remove-Item -Recurse backend/.venv
```

### QA/Prod
```powershell
# Stop og slet containers + volumes
docker compose -f deploy/docker-compose.yml down -v

# Slet images
docker compose -f deploy/docker-compose.yml down --rmi all
```

## 🐛 Troubleshooting

### Backend starter ikke
- Tjek at port 8000 ikke er optaget: `netstat -ano | findstr :8000`
- Tjek at `.env`-fil eksisterer i `backend/`
- Tjek at `uv sync` er kørt

### Frontend kan ikke kalde backend
- Tjek at backend kører på port 8000
- Tjek at Vite proxy er konfigureret korrekt i `vite.config.ts`
- Tjek browser DevTools Network tab for fejl

### Docker healthcheck fejler
- Tjek backend logs: `docker compose -f deploy/docker-compose.yml logs backend`
- Tjek at DATABASE_URL i `deploy/.env` er korrekt
- Tjek at curl er installeret i backend container

### Database-fejl i prod
- Tjek at volume `sqlite-data` eksisterer: `docker volume ls`
- Tjek at backend container har skrivetilladelse: user `appuser` ejer `/app/data`

## 📚 Videre læsning

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLModel Documentation](https://sqlmodel.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)

## 📄 Licens

Dette er et minimal bootstrap-projekt uden specifik licens.
