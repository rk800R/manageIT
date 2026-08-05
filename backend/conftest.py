"""
Test utilities and fixtures for the Academic Automation Assistant.
"""

import pytest
from typing import Generator
from unittest.mock import Mock, patch


@pytest.fixture
def mock_db():
    """Provide a mock database connection."""
    mock = Mock()
    mock.is_connected.return_value = True
    mock.cursor.return_value = Mock()
    return mock


@pytest.fixture
def mock_google_credentials():
    """Provide mock Google OAuth credentials."""
    mock = Mock()
    mock.valid = True
    mock.expired = False
    mock.refresh_token = None
    return mock


@pytest.fixture
def mock_env_vars(monkeypatch):
    """Set up environment variables for testing."""
    test_env = {
        "DB_HOST": "localhost",
        "DB_USER": "test_user",
        "DB_PASSWORD": "test_pass",
        "DB_NAME": "test_db",
        "GOOGLE_CLIENT_ID": "test_client_id",
        "GOOGLE_CLIENT_SECRET": "test_client_secret",
        "CORS_ORIGINS": "http://localhost:3000",
        "LOG_LEVEL": "DEBUG"
    }
    for key, value in test_env.items():
        monkeypatch.setenv(key, value)
    return test_env
