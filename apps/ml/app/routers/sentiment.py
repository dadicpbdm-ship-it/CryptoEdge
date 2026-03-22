import json
import random
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Request

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/{symbol}", summary="Sentiment analysis for a symbol")
async def get_sentiment(request: Request, symbol: str):
    """
    Returns a sentiment score for the given crypto symbol.
    In production, feed this with real news/social media data and an NLP model.
    """
    symbol = symbol.upper()
    cache_key = f"ml:sentiment:{symbol}"

    cached = await request.app.state.redis.get(cache_key)
    if cached:
        return json.loads(cached)

    # ── Mock sentiment ──────────────────────────────────────────
    # TODO: Replace with real NLP pipeline:
    #   articles = fetch_news(symbol)
    #   scores   = nlp_pipeline(articles)
    #   sentiment = aggregate_scores(scores)
    score = round(random.uniform(-1.0, 1.0), 3)
    label = (
        "very_positive" if score > 0.6
        else "positive"   if score > 0.2
        else "neutral"    if score > -0.2
        else "negative"   if score > -0.6
        else "very_negative"
    )
    result = {
        "symbol": symbol,
        "score": score,
        "label": label,
        "sources_analyzed": random.randint(20, 200),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }

    # Cache 2 min
    await request.app.state.redis.setex(cache_key, 120, json.dumps(result))
    return result
