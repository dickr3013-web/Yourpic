import os
from typing import List, Union
from pydantic_settings import BaseSettings
from pydantic import AnyHttpUrl, validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "Custom Frame API"
    PROJECT_VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # CORS - Explicitly allowing Frontend ports
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:3004",
        "http://localhost:3005",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3003",
        "http://127.0.0.1:5173",
        "http://localhost:8002",
        "http://127.0.0.1:8002",
    ]

    @validator("BACKEND_CORS_ORIGINS", pre=True)
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> Union[List[str], str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError(v)

    # Database - Centralized in root
    DATABASE_URL: str = "sqlite:///C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db"

    # Google Auth - Required: Replace with your actual Client ID from Google Cloud Console
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "")

    # MeSomb API Keys (Mobile Money)
    MESOMB_APP_KEY: str = os.getenv("MESOMB_APP_KEY", "9de474f7b7e7c7e599e7a676a5ab0ba5d6046533")
    MESOMB_ACCESS_KEY: str = os.getenv("MESOMB_ACCESS_KEY", "6fa83b48-be14-43a5-b7b1-61a3df0693b8")
    MESOMB_SECRET_KEY: str = os.getenv("MESOMB_SECRET_KEY", "e8f7fad3-7af5-44ae-a234-2801f40d2fab")

    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-change-me")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8 # 8 days

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
