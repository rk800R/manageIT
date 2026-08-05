import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

class TestHealth:
    def test_root_endpoint(self):
        """Test health check endpoint."""
        response = client.get("/")
        assert response.status_code == 200
        assert "message" in response.json()
        assert response.json()["status"] == "operational"

class TestAssignments:
    def test_get_db_assignments_no_auth(self):
        """Test getting assignments without authentication."""
        response = client.get("/db/assignments")
        # Should succeed without auth for now (development)
        assert response.status_code in [200, 401, 403]

class TestErrorHandling:
    def test_nonexistent_endpoint(self):
        """Test 404 handling."""
        response = client.get("/nonexistent")
        assert response.status_code == 404

@pytest.fixture
def test_db_connection():
    """Test database connection."""
    from database import get_db
    db_gen = get_db()
    db = next(db_gen)
    yield db
    try:
        next(db_gen)
    except StopIteration:
        pass

def test_database_module_imports():
    """Test that database module can be imported."""
    from database import DB_CONFIG, get_db
    assert DB_CONFIG
    assert callable(get_db)

def test_services_module_imports():
    """Test that services module can be imported."""
    from services import SCOPES, get_classroom_assignments
    assert SCOPES
    assert callable(get_classroom_assignments)

def test_config_module_imports():
    """Test that config module can be imported."""
    from config import API_TITLE, API_VERSION, DB_HOST
    assert API_TITLE == "Academic Automation Assistant"
    assert API_VERSION == "1.0.0"
