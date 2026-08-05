"""Database connection and session management."""
from typing import Generator
import mysql.connector
from mysql.connector import Error as MySQLError
import logging
from config import settings

logger = logging.getLogger(__name__)


def get_db() -> Generator:
    """Get database connection with proper error handling.
    
    Yields:
        mysql.connector.connection: Database connection object
        
    Raises:
        MySQLError: If database connection fails
    """
    db = None
    try:
        db = mysql.connector.connect(**settings.db_config)
        yield db
    except MySQLError as e:
        logger.error(f"Database connection failed: {str(e)}")
        raise
    finally:
        if db and db.is_connected():
            db.close()


def execute_query(query: str, params: tuple = None):
    """Execute a database query safely.
    
    Args:
        query: SQL query to execute
        params: Query parameters
        
    Raises:
        MySQLError: If query execution fails
    """
    db = None
    try:
        db = mysql.connector.connect(**settings.db_config)
        cursor = db.cursor(dictionary=True)
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        db.commit()
        cursor.close()
    except MySQLError as e:
        logger.error(f"Query execution failed: {str(e)}")
        raise
    finally:
        if db and db.is_connected():
            db.close()
