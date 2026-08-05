from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import OAuth2AuthorizationCodeBearer
from fastapi.middleware.cors import CORSMiddleware
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
import mysql.connector
from mysql.connector import Error as MySQLError
import os
import json
import logging
from typing import Generator, List, Optional, Dict
from dotenv import load_dotenv
from pydantic import BaseModel
from services import get_classroom_assignments, get_calendar_events

# Pydantic models for validation
class Assignment(BaseModel):
    id: str
    title: str
    course: str
    dueDate: Optional[str] = None
    description: Optional[str] = ""

class AssignmentResponse(BaseModel):
    assignments: List[Assignment]

class DBAssignment(BaseModel):
    id: int
    user_id: int
    google_classroom_id: Optional[str] = None
    title: str
    subject: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = 'individual'
    due_date: Optional[str] = None
    submission_date: Optional[str] = None
    status: str
    max_points: Optional[float] = None
    earned_points: Optional[float] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

class DBAssignmentResponse(BaseModel):
    assignments: List[DBAssignment]

class CalendarEventResponse(BaseModel):
    events: List[CalendarEvent]

class CalendarEvent(BaseModel):
    id: str
    summary: str
    start: Dict[str, str]
    end: Dict[str, str]
    description: Optional[str] = None

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Academic Automation Assistant",
    version="1.0.0",
    description="Automation tool for managing academic assignments and calendar"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database configuration
DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "academic_assistant")
}

# Database connection with error handling
def get_db() -> Generator:
    """Get database connection with proper error handling."""
    try:
        db = mysql.connector.connect(**DB_CONFIG)
        yield db
    except MySQLError as e:
        logger.error(f"Database connection failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Database connection failed")
    finally:
        if db.is_connected():
            db.close()

# Google OAuth setup with validation
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")

if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
    logger.warning("Google OAuth credentials not configured. OAuth will not work.")

SCOPES = [
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
    'https://www.googleapis.com/auth/calendar'
]

# Convert scopes list to dict for OAuth2AuthorizationCodeBearer
SCOPES_DICT = {scope: scope for scope in SCOPES}

oauth2_scheme = OAuth2AuthorizationCodeBearer(
    authorizationUrl="https://accounts.google.com/o/oauth2/auth",
    tokenUrl="https://oauth2.googleapis.com/token",
    scopes=SCOPES_DICT
)

def get_credentials(token: str = Depends(oauth2_scheme)) -> Credentials:
    """Get and refresh Google credentials."""
    try:
        creds = Credentials(token=token)
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
        return creds
    except Exception as e:
        logger.error(f"Credential refresh failed: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid or expired credentials")

@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint."""
    return {
        "message": "Academic Automation Assistant API",
        "version": "1.0.0",
        "status": "operational"
    }

@app.get("/assignments", tags=["Assignments"], response_model=AssignmentResponse)
async def get_assignments(creds: Credentials = Depends(get_credentials), db = Depends(get_db)):
    """Fetch assignments from Google Classroom and sync with database."""
    try:
        logger.info("Fetching assignments from Google Classroom")
        assignments = get_classroom_assignments(creds)
        cursor = db.cursor()
        
        for assignment in assignments:
            # Save to DB (assume user_id=1 for now)
            try:
                cursor.execute("""
                    INSERT INTO assignments (user_id, title, subject, type, due_date, status)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE title=VALUES(title), due_date=VALUES(due_date)
                """, (1, assignment['title'], assignment['course'], 'individual', assignment['dueDate'], 'pending'))
            except MySQLError as e:
                logger.error(f"Error saving assignment to DB: {str(e)}")
                    
        db.commit()
        cursor.close()
        logger.info(f"Successfully fetched {len(assignments)} assignments")
        return {"assignments": assignments}
    except Exception as e:
        logger.error(f"Error fetching assignments: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch assignments: {str(e)}")

@app.get("/db/assignments", tags=["Assignments"], response_model=DBAssignmentResponse)
async def get_db_assignments(creds: Credentials = Depends(get_credentials), db = Depends(get_db)):
    """Get assignments from database."""
    try:
        logger.info("Fetching assignments from database")
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM assignments WHERE user_id = 1")
        assignments = cursor.fetchall()
        cursor.close()
        logger.info(f"Retrieved {len(assignments)} assignments from database")
        return {"assignments": assignments}
    except MySQLError as e:
        logger.error(f"Database error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve assignments from database")
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred")

@app.get("/calendar", tags=["Calendar"], response_model=CalendarEventResponse)
async def get_calendar(creds: Credentials = Depends(get_credentials)):
    """Fetch upcoming calendar events."""
    try:
        logger.info("Fetching calendar events")
        events = get_calendar_events(creds)
        logger.info(f"Successfully fetched {len(events)} calendar events")
        return {"events": events}
    except Exception as e:
        logger.error(f"Error fetching calendar events: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch calendar events: {str(e)}")

# TODO: Add routes for analytics, and bulk operations