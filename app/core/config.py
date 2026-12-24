from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    SECRET_KEY: str

    APP_NAME: str = "Cal Def"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"  # development | production

    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    RESET_TOKEN_EXPIRE_MINUTES: int = 30
    GEMINI_API_KEY: str
    GEMINI_MODEL: str
    ADMIN_EMAIL: str = ""

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent.parent.parent / ".env",
        extra="ignore",
    )

   
   

settings = Settings()