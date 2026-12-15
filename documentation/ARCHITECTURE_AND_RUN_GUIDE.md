# FarmLink – Architecture, API & Viva Guide

## 1. System Overview
FarmLink is an **AI-Enabled Tamil Voice-Based Agricultural Marketplace** built as a 4-tier polyglot architecture:

1. **Frontend (`FarmLink/frontend`)**: React 19 + Vite + Tailwind CSS + Recharts + Web Speech API (`ta-IN`) behind a `SpeechProvider` abstraction (`src/services/speechService.js`).
2. **Backend (`FarmLink/backend`)**: Java 25 + Spring Boot 3.4.5 + Spring Security (JWT + BCrypt) + Spring Data JPA.
3. **Database (`FarmLink/database`)**: MySQL 8.0 (`farmlink_db`, `utf8mb4`) with 12 normalized tables (`01_schema.sql`, `02_seed_categories.sql`, `03_seed_market_data.sql`).
4. **AI/ML Microservice (`FarmLink/ml-service`)**: Python + FastAPI + Pandas + NumPy + Scikit-learn `RandomForestRegressor`.

## 2. Four Core Innovations
1. **Tamil Voice Assistant (`ta-IN`)**: Captures Tamil speech (with text fallback & clickable sample phrases), parses commodity, quantity, unit, and price via `TamilVoiceParserService`, speaks confirmation prompts aloud in Tamil, and saves to `products` (`listing_source = TAMIL_VOICE`) only after explicit farmer confirmation. Raw audio is never stored—only transcripts, intents, and statuses in `voice_sessions`.
2. **Assisted Farmer System**: Village Digital Assistants onboard farmers who do not own smartphones (`has_smartphone = false`, `password_hash = NULL`) with mandatory recorded consent, manage listings on their behalf, and record every action in `assistant_actions`.
3. **AI-Based Price Recommendation**: Spring Boot calls the Python FastAPI `RandomForestRegressor` (`/predict`) and automatically falls back to a transparent MySQL `market_prices` historical modal-price baseline if the ML service is offline. Every recommendation displays its method, source, latest date, verification status, and a clear disclaimer that prices are advisory only.
4. **Supply Chain Price Transparency**: Compares farmer selling prices (including live FarmLink averages) against wholesale and retail observations (`price_observations`), tagging each stage `VERIFIED`, `ESTIMATED`, or `UNAVAILABLE`, with source, date, and honest logistics context.

## 3. Running All Services Locally
1. **ML Service (Terminal 1 — `FarmLink/ml-service`):**
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
2. **Spring Boot Backend (Terminal 2 — `FarmLink/backend`):**
   ```powershell
   mvn spring-boot:run
   ```
3. **React Frontend (Terminal 3 — `FarmLink/frontend`):**
   ```powershell
   npm run dev
   ```
