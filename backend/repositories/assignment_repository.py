"""Assignment repository for database operations."""
from typing import List, Dict, Optional
from mysql.connector import connection
import logging

logger = logging.getLogger(__name__)


class AssignmentRepository:
    """Repository for assignment database operations."""
    
    @staticmethod
    def get_by_user_id(db: connection.MySQLConnection, user_id: int) -> List[Dict]:
        """Get all assignments for a user.
        
        Args:
            db: Database connection
            user_id: User ID
            
        Returns:
            List of assignment dictionaries
        """
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM assignments WHERE user_id = %s", (user_id,))
        assignments = cursor.fetchall()
        cursor.close()
        return assignments
    
    @staticmethod
    def save_assignment(
        db: connection.MySQLConnection,
        user_id: int,
        title: str,
        subject: str,
        assignment_type: str,
        due_date: Optional[str],
        status: str = 'pending'
    ) -> int:
        """Save or update an assignment.
        
        Args:
            db: Database connection
            user_id: User ID
            title: Assignment title
            subject: Course/subject name
            assignment_type: Type of assignment
            due_date: Due date
            status: Assignment status
            
        Returns:
            Assignment ID
        """
        cursor = db.cursor()
        cursor.execute("""
            INSERT INTO assignments (user_id, title, subject, type, due_date, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE title=VALUES(title), due_date=VALUES(due_date)
        """, (user_id, title, subject, assignment_type, due_date, status))
        db.commit()
        assignment_id = cursor.lastrowid
        cursor.close()
        return assignment_id
    
    @staticmethod
    def bulk_save_assignments(
        db: connection.MySQLConnection,
        user_id: int,
        assignments: List[Dict]
    ) -> int:
        """Bulk save assignments from Google Classroom.
        
        Args:
            db: Database connection
            user_id: User ID
            assignments: List of assignment dictionaries from Google
            
        Returns:
            Number of assignments saved
        """
        cursor = db.cursor()
        count = 0
        for assignment in assignments:
            try:
                cursor.execute("""
                    INSERT INTO assignments 
                    (user_id, google_classroom_id, title, subject, type, due_date, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE 
                        title=VALUES(title), 
                        due_date=VALUES(due_date),
                        updated_at=CURRENT_TIMESTAMP
                """, (
                    user_id,
                    assignment.get('id'),
                    assignment.get('title', 'Untitled'),
                    assignment.get('course', 'Unknown'),
                    'individual',
                    assignment.get('dueDate'),
                    'pending'
                ))
                count += 1
            except Exception as e:
                logger.error(f"Error saving assignment: {str(e)}")
        
        db.commit()
        cursor.close()
        return count
    
    @staticmethod
    def update_status(
        db: connection.MySQLConnection,
        assignment_id: int,
        status: str
    ) -> bool:
        """Update assignment status.
        
        Args:
            db: Database connection
            assignment_id: Assignment ID
            status: New status
            
        Returns:
            True if successful
        """
        cursor = db.cursor()
        cursor.execute(
            "UPDATE assignments SET status = %s WHERE id = %s",
            (status, assignment_id)
        )
        db.commit()
        affected = cursor.rowcount > 0
        cursor.close()
        return affected
    
    @staticmethod
    def delete_assignment(
        db: connection.MySQLConnection,
        assignment_id: int,
        user_id: int
    ) -> bool:
        """Delete an assignment.
        
        Args:
            db: Database connection
            assignment_id: Assignment ID
            user_id: User ID (for security)
            
        Returns:
            True if deleted
        """
        cursor = db.cursor()
        cursor.execute(
            "DELETE FROM assignments WHERE id = %s AND user_id = %s",
            (assignment_id, user_id)
        )
        db.commit()
        affected = cursor.rowcount > 0
        cursor.close()
        return affected
