from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import public, citizen, operator, admin, auth
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Aadhaar Lifecycle Intelligence System (ALIS)",
    description="Backend API for Aadhaar governance and intelligence",
    version="1.0.0"
)

# Configure CORS - Allow frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174", 
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "*"  # Allow all for development
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(public.router, prefix="/api/public", tags=["Public"])
app.include_router(citizen.router, prefix="/api/citizen", tags=["Citizen"])
app.include_router(operator.router, prefix="/api/operator", tags=["Operator"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])


@app.on_event("startup")
async def startup_event():
    logger.info("=" * 50)
    logger.info("ALIS Backend Server Starting...")
    logger.info("API Documentation: http://localhost:8000/docs")
    logger.info("=" * 50)


@app.get("/")
def root():
    # Force reload - CORS fix applied
    return {"status": "ALIS Backend Running", "version": "1.0.0", "cors": "enabled"}

