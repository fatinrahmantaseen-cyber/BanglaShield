"""Tests for GET /health endpoint and CORS configuration."""

import os
from fastapi.testclient import TestClient
from backend.app.core.config import Settings


def test_health_check_returns_ok(client: TestClient):
    """Verify that GET /health returns 200 with healthy status."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "BanglaShield" in data["service"]
    assert "version" in data


def test_cors_headers_allowed_origin(client: TestClient):
    """Verify that requests from allowed origins receive proper CORS response headers."""
    response = client.options(
        "/api/v1/scan-url",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"


def test_cors_headers_disallowed_origin(client: TestClient):
    """Verify that requests from unauthorized origins do not receive allow headers."""
    response = client.options(
        "/api/v1/scan-url",
        headers={
            "Origin": "https://unauthorized-malicious-domain.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.headers.get("access-control-allow-origin") is None


def test_settings_parses_frontend_origin(monkeypatch):
    """Verify that Settings loads custom production frontend origins from environment."""
    monkeypatch.setenv("FRONTEND_ORIGIN", "https://banglashield.vercel.app/,https://preview.vercel.app,*")
    monkeypatch.setenv("ALLOWED_ORIGINS", "*,https://custom.banglashield.com")
    custom_settings = Settings()
    assert "https://banglashield.vercel.app" in custom_settings.CORS_ORIGINS
    assert "https://preview.vercel.app" in custom_settings.CORS_ORIGINS
    assert "https://custom.banglashield.com" in custom_settings.CORS_ORIGINS
    assert "http://localhost:3000" in custom_settings.CORS_ORIGINS
    # Ensure trailing slash was stripped
    assert "https://banglashield.vercel.app/" not in custom_settings.CORS_ORIGINS
    # Ensure wildcard is explicitly rejected
    assert "*" not in custom_settings.CORS_ORIGINS
