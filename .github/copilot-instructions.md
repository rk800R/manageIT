# Academic Automation Assistant

A full-stack web application for managing academic assignments and calendar events from Google Classroom and Google Calendar.

## Tech Stack

- **Backend**: FastAPI with Python 3.11+
- **Frontend**: React 18 with Material-UI
- **Database**: MySQL 8.0
- **Container**: Docker & Docker Compose

## Project Structure

```
ManageIT/
├── backend/              # FastAPI backend
│   ├── main.py          # Main application entry
│   ├── config.py        # Configuration management
│   ├── database.py      # Database connection logic
│   ├── services.py      # Google API integration
│   └── test_main.py     # Backend tests
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # State management
│   │   ├── services/    # API client
│   │   └── utils/       # Helper functions
│   └── package.json
├── database/             # Database schema
└── docker-compose.yml   # Container orchestration
```

## Development Guidelines

### Backend
- Use FastAPI dependency injection for database connections
- All endpoints should have proper type hints and docstrings
- Use Pydantic models for request/response validation
- Log all errors with appropriate severity levels
- Environment variables via python-dotenv

### Frontend
- Use functional components with hooks
- Global state via React Context API
- Material-UI for consistent design
- Axios with interceptors for API calls
- Write tests for utility functions

### Database
- Use parameterized queries (no string concatenation)
- All tables should have created_at/updated_at timestamps
- Foreign keys with ON DELETE CASCADE where appropriate
- Index frequently queried columns

## Quick Start

```bash
# Backend
cd backend && pip install -r requirements.txt && uvicorn main:app --reload

# Frontend
cd frontend && npm install && npm start

# Docker (full stack)
docker-compose up -d
```

## API Documentation
- Swagger: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

```bash
# Backend tests
cd backend && pytest

# Frontend tests
cd frontend && npm test
```