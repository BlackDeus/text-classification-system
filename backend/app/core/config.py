from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / '.env', extra='ignore')
    database_url: str
    jwt_secret_key: str
    jwt_algorithm: str = 'HS256'
    access_token_expire_minutes: int = 60
    model_path: Path = ROOT / 'artifacts/model.joblib'
    confidence_threshold: float = .70
    confidence_margin: float = .15
    cors_origins: list[str] = ['http://localhost:5173']

settings = Settings()
