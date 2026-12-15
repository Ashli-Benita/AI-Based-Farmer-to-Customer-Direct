from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health_returns_trained_model_info() -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "UP"
    assert body["training_samples"] >= 20


def test_predict_returns_ordered_price_range() -> None:
    resp = client.post(
        "/predict",
        json={
            "commodity_en": "Country Tomato",
            "variety": "Nattu Thakkali",
            "district": "Dindigul",
            "market_name": "Oddanchatram Vegetable Market",
            "price_date": "2026-12-08",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["recommended_min"] <= body["recommended_modal"] <= body["recommended_max"]
    assert body["model_type"] == "Scikit-learn RandomForestRegressor"
    assert "does not guarantee a sale" in body["disclaimer"]
