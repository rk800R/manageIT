"""Database connection and session management."""
from typing import Generator
import mysql.connector
from mysql.connector import Error as MySQLError
import os
import logging

logger = logging.getLogger(__name__)

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", "academic_assistant")
}

def get_db() -> Generator:
    """Get database connection with proper error handling."""
    db = None
    try:
        db = mysql.connector.connect(**DB_CONFIG)
        yield db
    except MySQLError as e:
        logger.error(f"Database connection failed: {str(e)}")
        raise
    finally:
        if db and db.is_connected():
            db.close()

def execute_query(query: str, params: tuple = None):
    """Execute a database query safely."""
    db = None
    try:
        db = mysql.connector.connect(**DB_CONFIG)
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
