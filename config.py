from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    secret_key: str = "hummingbird-fastapi-dashboard-secret-key-2026"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    database_url: str = "postgresql://postgres:Oracle123@localhost:5432/dashboard_db"

    class Config:
        env_file = ".env"

settings = Settings()
