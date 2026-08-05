"""Health check router."""
from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/")
async def root():
    """Health check endpoint."""
    return {
        "message": "Academic Automation Assistant API",
        "version": "1.0.0",
        "status": "operational"
    }
