"""Calendar router for handling calendar-related endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from google.oauth2.credentials import Credentials
import logging
from typing import Annotated

from services import get_calendar_events
from models.schemas import CalendarEvent, CalendarEventResponse
from middleware.auth import get_credentials

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/calendar", tags=["Calendar"])


@router.get("", response_model=CalendarEventResponse)
async def get_calendar(creds: Annotated[Credentials, Depends(get_credentials)]):
    """Fetch upcoming calendar events.
    
    Args:
        creds: Google OAuth2 credentials
        
    Returns:
        CalendarEventResponse: List of calendar events
        
    Raises:
        HTTPException: If fetching events fails
    """
    try:
        logger.info("Fetching calendar events")
        events = get_calendar_events(creds)
        logger.info(f"Successfully fetched {len(events)} calendar events")
        return {"events": events}
    except Exception as e:
        logger.error(f"Error fetching calendar events: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch calendar events: {str(e)}")
