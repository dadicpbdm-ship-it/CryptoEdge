import logging
import redis.asyncio as aioredis

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.routers import predict, sentiment, health

logging.basicConfig(level=settings.log_level)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start-up: connect Redis
    app.state.redis = aioredis.Redis(
        host=settings.redis_host,
        port=settings.redis_port,
        password=settings.redis_password or None,
        decode_responses=True,
    )
    logger.info("✅ Redis connected")
    yield
    # Shutdown
    await app.state.redis.aclose()
    logger.info("Redis disconnected")


app = FastAPI(
    title="CryptoEdge ML Service",
    description="AI-powered price prediction and sentiment analysis for crypto assets.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS — backend calls this internally; restrict origins in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["Health"])
app.include_router(predict.router,   prefix="/predict",   tags=["Prediction"])
app.include_router(sentiment.router, prefix="/sentiment", tags=["Sentiment"])
