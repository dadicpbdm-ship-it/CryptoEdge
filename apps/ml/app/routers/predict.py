import json
import random
import logging
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Request

logger = logging.getLogger(__name__)

router = APIRouter()

HORIZONS = Literal["1h", "4h", "1d", "7d"]
SIGNALS  = ["strong_buy", "buy", "neutral", "sell", "strong_sell"]


@router.get("/{symbol}", summary="Price prediction for a symbol")
async def predict_price(request: Request, symbol: str, horizon: HORIZONS = "1d"):
    """
    Returns a price prediction for the given crypto symbol and time horizon.
    In production, replace the mock logic with a trained ML model inference.
    """
    symbol = symbol.upper()
    cache_key = f"ml:predict:{symbol}:{horizon}"

    # Try cache
    cached = await request.app.state.redis.get(cache_key)
    if cached:
        logger.debug("Cache hit: %s", cache_key)
        return json.loads(cached)

    # ── Mock prediction ─────────────────────────────────────────
    # TODO: Replace with real model inference:
    #   model = load_model(symbol)
    #   features = fetch_features(symbol, horizon)
    #   prediction = model.predict(features)
    base_prices = {"BTC": 65000, "ETH": 3400, "SOL": 170, "BNB": 580}
    current = base_prices.get(symbol, 100)
    delta   = random.uniform(-0.1, 0.15)
    predicted = round(current * (1 + delta), 2)
    confidence = round(random.uniform(0.55, 0.92), 2)
    signal_idx = int((delta + 0.1) / 0.05)
    signal = SIGNALS[min(max(signal_idx, 0), len(SIGNALS) - 1)]

    result = {
        "symbol": symbol,
        "current_price": current,
        "predicted_price": predicted,
        "confidence": confidence,
        "horizon": horizon,
        "signal": signal,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }

    # Cache 5 min
    await request.app.state.redis.setex(cache_key, 300, json.dumps(result))
    return result
