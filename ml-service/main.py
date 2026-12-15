from __future__ import annotations

import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from model_service import PriceRecommendationModel

app = FastAPI(
    title="FarmLink AI Price Recommendation Service",
    description="Scikit-learn price prediction microservice for FarmLink agricultural marketplace.",
    version="1.0.0",
)

ml_model = PriceRecommendationModel()


class PredictRequest(BaseModel):
    commodity_en: str = Field(..., min_length=1, max_length=120)
    variety: str | None = None
    district: str | None = None
    market_name: str | None = None
    price_date: str | None = None


class MarketPriceRecord(BaseModel):
    commodity_en: str
    variety: str | None = None
    market_name: str | None = None
    district: str | None = None
    price_date: str
    modal_price: float


class RetrainRequest(BaseModel):
    records: list[MarketPriceRecord] | None = None


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "status": "UP",
        "service": "farmlink-ml-service",
        "model_type": "RandomForestRegressor",
        "training_samples": ml_model.training_samples,
        "trained_at": ml_model.trained_at,
    }


@app.post("/predict")
def predict_price(payload: PredictRequest) -> dict[str, object]:
    return ml_model.predict(
        commodity_en=payload.commodity_en,
        variety=payload.variety,
        district=payload.district,
        market_name=payload.market_name,
        price_date=payload.price_date,
    )


@app.post("/retrain")
def retrain(payload: RetrainRequest | None = None) -> dict[str, object]:
    try:
        if payload and payload.records:
            df = pd.DataFrame([item.model_dump() for item in payload.records])
            return ml_model.train_from_dataframe(df)
        return ml_model.train_from_csv()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
