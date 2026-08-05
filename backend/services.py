"""Google Classroom and Calendar service integration."""
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

SCOPES = [
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
    'https://www.googleapis.com/auth/calendar'
]

def refresh_credentials(creds: Credentials) -> Credentials:
    """Refresh Google credentials if expired."""
    try:
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
        return creds
    except Exception as e:
        logger.error(f"Credential refresh failed: {str(e)}")
        raise

def get_classroom_assignments(creds: Credentials) -> List[Dict[str, Any]]:
    """Fetch assignments from Google Classroom."""
    try:
        creds = refresh_credentials(creds)
        service = build('classroom', 'v1', credentials=creds)
        courses = service.courses().list().execute()
        assignments = []
        
        for course in courses.get('courses', []):
            coursework = service.courses().courseWork().list(courseId=course['id']).execute()
            for work in coursework.get('courseWork', []):
                due_date = None
                if 'dueDate' in work:
                    due_date = f"{work['dueDate']['year']}-{work['dueDate']['month']:02d}-{work['dueDate']['day']:02d}"
                
                assignments.append({
                    'id': work['id'],
                    'title': work.get('title', 'Untitled'),
                    'course': course.get('name', 'Unknown'),
                    'dueDate': due_date,
                    'description': work.get('description', '')
                })
        
        logger.info(f"Retrieved {len(assignments)} assignments from Google Classroom")
        return assignments
    except Exception as e:
        logger.error(f"Error fetching classroom assignments: {str(e)}")
        raise

def get_calendar_events(creds: Credentials, max_results: int = 10) -> List[Dict[str, Any]]:
    """Fetch upcoming calendar events."""
    try:
        creds = refresh_credentials(creds)
        service = build('calendar', 'v3', credentials=creds)
        events = service.events().list(
            calendarId='primary',
            maxResults=max_results,
            singleEvents=True,
            orderBy='startTime'
        ).execute()
        
        logger.info(f"Retrieved {len(events.get('items', []))} calendar events")
        return events.get('items', [])
    except Exception as e:
        logger.error(f"Error fetching calendar events: {str(e)}")
        raise
