"""Assignment router for handling assignment-related endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from google.oauth2.credentials import Credentials
from mysql.connector import Error as MySQLError
import logging
from typing import Annotated

from database import get_db
from services import get_classroom_assignments
from models.schemas import Assignment, AssignmentResponse, DBAssignment, DBAssignmentResponse
from middleware.auth import get_credentials
from repositories.assignment_repository import AssignmentRepository

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/assignments", tags=["Assignments"])


@router.get("", response_model=AssignmentResponse)
async def get_assignments(
    creds: Annotated[Credentials, Depends(get_credentials)],
    db: Annotated = Depends(get_db)
):
    """Fetch assignments from Google Classroom and sync with database.
    
    Args:
        creds: Google OAuth2 credentials
        db: Database connection
        
    Returns:
        AssignmentResponse: List of assignments from Google Classroom
        
    Raises:
        HTTPException: If fetching or syncing fails
    """
    try:
        logger.info("Fetching assignments from Google Classroom")
        assignments = get_classroom_assignments(creds)
        
        # Use repository to save assignments
        repo = AssignmentRepository()
        count = repo.bulk_save_assignments(db, user_id=1, assignments=assignments)
        logger.info(f"Saved {count} assignments to database")
        
        logger.info(f"Successfully fetched {len(assignments)} assignments")
        return {"assignments": assignments}
    except Exception as e:
        logger.error(f"Error fetching assignments: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch assignments: {str(e)}")


@router.get("/db", response_model=DBAssignmentResponse)
async def get_db_assignments(
    creds: Annotated[Credentials, Depends(get_credentials)],
    db: Annotated = Depends(get_db)
):
    """Get assignments from database.
    
    Args:
        creds: Google OAuth2 credentials
        db: Database connection
        
    Returns:
        DBAssignmentResponse: List of assignments from database
        
    Raises:
        HTTPException: If database query fails
    """
    try:
        logger.info("Fetching assignments from database")
        repo = AssignmentRepository()
        assignments = repo.get_by_user_id(db, user_id=1)
        logger.info(f"Retrieved {len(assignments)} assignments from database")
        return {"assignments": assignments}
    except MySQLError as e:
        logger.error(f"Database error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve assignments from database")
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail="An unexpected error occurred")
