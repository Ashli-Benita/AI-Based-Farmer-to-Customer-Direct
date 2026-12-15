# AI-Based Farmer-to-Customer Direct Marketplace (FarmLink)

**FarmLink** is an AI-Enabled Tamil Voice-Based Agricultural Marketplace built with **React + Vite + Tailwind CSS**, **Java + Spring Boot + Spring Security (JWT)**, **MySQL 8.0**, and **Python FastAPI + Scikit-learn**.

## Core Modules
1. **Tamil Voice Assistant (`ta-IN`)**: Browser Web Speech API behind a `SpeechProvider` abstraction + text fallback, Tamil NLU intent/entity extraction, spoken Tamil confirmation before saving, and privacy-preserving transcript-only persistence (`voice_sessions`).
2. **Assisted Farmer System**: Village Digital Assistants onboard farmers without smartphones using recorded consent, manage produce listings on their behalf, and record an immutable audit trail (`assistant_actions`).
3. **AI-Based Price Recommendation**: Python FastAPI + Scikit-learn `RandomForestRegressor` microservice (`/predict`) with automatic fallback to historical MySQL `market_prices` modal-price baselines.
4. **Supply Chain Price Transparency**: Compares farmer selling prices (plus live FarmLink averages) against wholesale and retail observations tagged `VERIFIED`, `ESTIMATED`, or `UNAVAILABLE` with source, date, and logistics context.
5. **Direct Marketplace Orders & Notifications**: Role-based portals (`FARMER`, `VILLAGE_ASSISTANT`, `CONSUMER`, `RETAILER`, `ADMIN`), transactional checkout with automatic stock updates, and live notifications.

## Project Structure
- `frontend/` — React + Vite + Tailwind CSS + Recharts
- `backend/` — Java Spring Boot REST API + Spring Security + JPA
- `database/` — MySQL normalized schema (`01_schema.sql`) and seed scripts (`02_seed_categories.sql`, `03_seed_market_data.sql`)
- `ml-service/` — Python FastAPI + Scikit-learn price recommendation microservice
- `documentation/` — Architecture and run guide (`ARCHITECTURE_AND_RUN_GUIDE.md`)

See [documentation/ARCHITECTURE_AND_RUN_GUIDE.md](documentation/ARCHITECTURE_AND_RUN_GUIDE.md) for local setup and run commands.
