"""Core configuration and security constants for BanglaShield API."""

import os
from typing import List, Set

class Settings:
    PROJECT_NAME: str = "BanglaShield Cybersecurity API"
    VERSION: str = "0.2.0"
    API_V1_PREFIX: str = "/api/v1"

    # Input security constraints
    MAX_URL_LENGTH: int = 2048
    MAX_MESSAGE_LENGTH: int = 4096
    ALLOWED_SCHEMES: Set[str] = {"http", "https"}

    def __init__(self) -> None:
        # Base allowed origins for local development
        self.CORS_ORIGINS: List[str] = [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]

        # Allow adding production frontend origin via environment variable (e.g. on Render)
        frontend_origin = os.getenv("FRONTEND_ORIGIN", "").strip()
        if frontend_origin:
            for origin in frontend_origin.split(","):
                cleaned = origin.strip().rstrip("/")
                if cleaned and cleaned != "*" and cleaned not in self.CORS_ORIGINS:
                    self.CORS_ORIGINS.append(cleaned)

        allowed_origins = os.getenv("ALLOWED_ORIGINS", "").strip()
        if allowed_origins:
            for origin in allowed_origins.split(","):
                cleaned = origin.strip().rstrip("/")
                if cleaned and cleaned != "*" and cleaned not in self.CORS_ORIGINS:
                    self.CORS_ORIGINS.append(cleaned)

settings = Settings()
