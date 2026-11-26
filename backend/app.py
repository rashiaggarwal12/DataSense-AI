import os
import sys

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.upload import router as upload_router
from api.schema import router as schema_router
from api.debug import router as debug_router
from api.query import router as query_router
from api.insight import router as insight_router
from api.chat import router as chat_router
from api.preview import router as preview_router


# -------------------------------------------------
# Environment
# -------------------------------------------------

load_dotenv()

# Windows consoles and log files often use a legacy encoding (cp1252) that
# can't print characters like emoji or the rupee sign. Without this, a
# user question containing one would crash the request when it's logged.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(errors="replace")
    except (AttributeError, ValueError):
        pass


# -------------------------------------------------
# Application
# -------------------------------------------------

app = FastAPI(
    title="DataSense AI API",
    version="1.0.0",
)


# -------------------------------------------------
# CORS
# -------------------------------------------------

# Local development origin
allowed_origins = [
    "http://localhost:5173",
]

# Production frontend origin
frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(
        frontend_url.rstrip("/")
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------
# Routers
# -------------------------------------------------

app.include_router(upload_router)
app.include_router(schema_router)
app.include_router(query_router)
app.include_router(insight_router)
app.include_router(chat_router)
app.include_router(preview_router)

# /debug exposes query internals for development. Off unless explicitly
# enabled, so it never ships to production by accident.
if os.getenv("ENABLE_DEBUG_ROUTES", "").lower() in ("1", "true", "yes"):
    app.include_router(debug_router)


# -------------------------------------------------
# Health / Root
# -------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to DataSense AI 🚀",
        "status": "healthy",
    }