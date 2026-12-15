from __future__ import annotations

from datetime import date, datetime
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

DATA_PATH = Path(__file__).parent / "data" / "tn_market_prices.csv"


def _parse_date_features(date_str: str | None) -> tuple[int, int]:
    if not date_str:
        today = date.today()
        return today.month, today.timetuple().tm_yday
    parsed = datetime.strptime(date_str[:10], "%Y-%m-%d").date()
    return parsed.month, parsed.timetuple().tm_yday


class PriceRecommendationModel:
    """Scikit-learn RandomForestRegressor pipeline for crop modal price prediction."""

    def __init__(self) -> None:
        self.pipeline: Pipeline | None = None
        self.training_samples: int = 0
        self.mae: float = 2.5
        self.trained_at: str = ""
        self.train_from_csv()

    def train_from_dataframe(self, df: pd.DataFrame) -> dict[str, Any]:
        clean = df.copy()
        clean["commodity_en"] = clean["commodity_en"].fillna("Unknown").astype(str).str.strip()
        clean["variety"] = clean["variety"].fillna("Standard").astype(str).str.strip()
        clean["market_name"] = clean["market_name"].fillna("Regional Market").astype(str).str.strip()
        clean["district"] = clean["district"].fillna("Tamil Nadu").astype(str).str.strip()

        parsed = clean["price_date"].astype(str).apply(_parse_date_features)
        clean["month"] = parsed.apply(lambda item: item[0])
        clean["day_of_year"] = parsed.apply(lambda item: item[1])
        clean["modal_price"] = pd.to_numeric(clean["modal_price"], errors="coerce")
        clean = clean.dropna(subset=["modal_price"])

        if clean.empty:
            raise ValueError("Cannot train model without valid modal_price rows.")

        features = ["commodity_en", "variety", "market_name", "district", "month", "day_of_year"]
        x = clean[features]
        y = clean["modal_price"].astype(float)

        preprocessor = ColumnTransformer(
            transformers=[
                (
                    "cat",
                    OneHotEncoder(handle_unknown="ignore"),
                    ["commodity_en", "variety", "market_name", "district"],
                ),
                ("num", "passthrough", ["month", "day_of_year"]),
            ]
        )

        model = RandomForestRegressor(n_estimators=120, random_state=42)
        pipeline = Pipeline(steps=[("preprocessor", preprocessor), ("regressor", model)])
        pipeline.fit(x, y)

        preds = pipeline.predict(x)
        mae = float(mean_absolute_error(y, preds))

        self.pipeline = pipeline
        self.training_samples = int(len(clean))
        self.mae = round(max(1.5, mae), 2)
        self.trained_at = datetime.now().isoformat(timespec="seconds")

        return {
            "model_type": "RandomForestRegressor",
            "training_samples": self.training_samples,
            "in_sample_mae": self.mae,
            "trained_at": self.trained_at,
        }

    def train_from_csv(self) -> dict[str, Any]:
        df = pd.read_csv(DATA_PATH)
        return self.train_from_dataframe(df)

    def predict(
        self,
        commodity_en: str,
        variety: str | None = None,
        district: str | None = None,
        market_name: str | None = None,
        price_date: str | None = None,
    ) -> dict[str, Any]:
        if self.pipeline is None:
            self.train_from_csv()

        month, day_of_year = _parse_date_features(price_date)
        row = pd.DataFrame(
            [
                {
                    "commodity_en": commodity_en.strip(),
                    "variety": (variety or "Standard").strip(),
                    "market_name": (market_name or "Regional Market").strip(),
                    "district": (district or "Tamil Nadu").strip(),
                    "month": month,
                    "day_of_year": day_of_year,
                }
            ]
        )

        predicted_modal = float(self.pipeline.predict(row)[0])
        # Compute spread from ensemble trees for an honest uncertainty band
        preprocessor = self.pipeline.named_steps["preprocessor"]
        regressor = self.pipeline.named_steps["regressor"]
        transformed = preprocessor.transform(row)
        tree_preds = np.array([tree.predict(transformed)[0] for tree in regressor.estimators_])
        std_dev = float(np.std(tree_preds))
        margin = max(self.mae, std_dev, predicted_modal * 0.08)

        rec_min = round(max(1.0, predicted_modal - margin), 2)
        rec_modal = round(max(1.0, predicted_modal), 2)
        rec_max = round(max(rec_modal + 1.0, predicted_modal + margin), 2)

        return {
            "commodity_en": commodity_en,
            "recommended_min": rec_min,
            "recommended_modal": rec_modal,
            "recommended_max": rec_max,
            "model_type": "Scikit-learn RandomForestRegressor",
            "training_samples": self.training_samples,
            "trained_at": self.trained_at,
            "disclaimer": (
                "AI price range is an advisory benchmark based on historical market patterns "
                "and does not guarantee a sale at the predicted price."
            ),
        }
