# FarmLink Deployment Guide

## Option 1: Cloud Deployment (Vercel + Render + Managed MySQL)
1. **Frontend (Vercel):**
   - Deployed from `FarmLink/frontend` (`vercel.json` handles React Router SPA rewrites).
   - Set environment variable `VITE_API_BASE_URL` in Vercel to your deployed Spring Boot URL (e.g., `https://farmlink-backend.onrender.com/api`).
2. **Database (Managed MySQL 8.0 — Aiven / Railway / TiDB Cloud):**
   - Run `database/01_schema.sql`, `database/02_seed_categories.sql`, and `database/03_seed_market_data.sql`.
3. **Backend & ML Service (Render Blueprint via `render.yaml`):**
   - Connect your GitHub repo on Render and deploy the Blueprint (`farmlink-ml-service` + `farmlink-backend`).
   - Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `ML_SERVICE_URL` (the Render URL of `farmlink-ml-service`), and `CORS_ALLOWED_ORIGINS` (your Vercel URL).

## Option 2: Full 4-Container Stack via Docker Compose
From `FarmLink/`:
```powershell
docker compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080/api/health`
- ML Service: `http://localhost:8000/health`
- MySQL (Docker container): port `3307` on host
