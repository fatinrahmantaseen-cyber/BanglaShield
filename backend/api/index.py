"""Vercel Serverless Function entrypoint for BanglaShield FastAPI backend."""

import sys
from pathlib import Path

# Ensure backend directory is on sys.path so 'app' package resolves cleanly
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.main import app

