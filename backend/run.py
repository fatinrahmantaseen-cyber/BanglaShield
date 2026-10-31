"""Entrypoint script for starting the FastAPI application with dynamic port binding."""

import os
import sys
from pathlib import Path
import uvicorn

# Ensure repository root and backend directory are in sys.path
current_dir = Path(__file__).resolve().parent
if str(current_dir.parent) not in sys.path:
    sys.path.insert(0, str(current_dir.parent))
if str(current_dir) not in sys.path:
    sys.path.insert(0, str(current_dir))

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    target = "backend.app.main:app" if (Path.cwd() / "backend").is_dir() else "app.main:app"
    uvicorn.run(target, host=host, port=port)

