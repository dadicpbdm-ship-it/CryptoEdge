from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ml_port: int = 8000
    ml_env: str = "development"

    # Redis
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_password: str | None = None

    # External APIs
    binance_api_key: str = ""
    binance_api_secret: str = ""
    coingecko_api_key: str = ""

    # Model
    model_dir: str = "./models"
    log_level: str = "INFO"


settings = Settings()
