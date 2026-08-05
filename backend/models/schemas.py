"""Database models for the Academic Automation Assistant."""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime


class Assignment(BaseModel):
    """Assignment model for API responses."""
    id: str
    title: str
    course: str
    dueDate: Optional[str] = None
    description: Optional[str] = ""


class AssignmentResponse(BaseModel):
    """Response model for assignments endpoint."""
    assignments: List[Assignment]


class DBAssignment(BaseModel):
    """Database assignment model."""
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
    """Response model for database assignments endpoint."""
    assignments: List[DBAssignment]


class CalendarEvent(BaseModel):
    """Calendar event model."""
    id: str
    summary: str
    start: Dict[str, str]
    end: Dict[str, str]
    description: Optional[str] = None


class CalendarEventResponse(BaseModel):
    """Response model for calendar events endpoint."""
    events: List[CalendarEvent]
