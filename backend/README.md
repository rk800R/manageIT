# Academic Automation Assistant - Backend

## Modularized Architecture

The backend has been restructured following best practices for maintainability and scalability:

### Project Structure
```
backend/
├── main.py                 # FastAPI application entry point
├── config.py              # Configuration management with Pydantic Settings
├── database.py            # Database connection management
├── services.py            # External service integrations (Google APIs)
├── requirements.txt       # Updated dependencies
├── models/
│   └── schemas.py        # Pydantic models for validation
├── routers/
│   ├── health.py         # Health check endpoints
│   ├── assignments.py    # Assignment-related endpoints
│   └── calendar.py       # Calendar endpoints
├── repositories/
│   └── assignment_repository.py  # Data access layer
└── middleware/
    └── auth.py           # Authentication dependencies
```

### Key Improvements

1. **Configuration Management**
   - Uses Pydantic Settings for type-safe environment configuration
   - Centralized settings with proper defaults
   - Environment variable validation

2. **Modular Routers**
   - Separated concerns by feature (health, assignments, calendar)
   - Cleaner main.py file
   - Easier to add new features

3. **Repository Pattern**
   - Data access logic separated from business logic
   - Easier to test and maintain
   - Supports future database changes

4. **Updated Dependencies**
   - FastAPI >= 0.109.0
   - Pydantic >= 2.6.0
   - Google API clients updated
   - All packages updated to latest stable versions

5. **Type Safety**
   - Full type annotations throughout
   - Modern Python 3.10+ syntax with Annotated types
   - Better IDE support and error detection

## Running the Application

```bash
# Install dependencies
pip install -r requirements.txt

# Set environment variables (optional)
export GOOGLE_CLIENT_ID=your_client_id
export GOOGLE_CLIENT_SECRET=your_client_secret
export DB_HOST=localhost
export DB_USER=root
export DB_PASSWORD=your_password
export DB_NAME=academic_assistant

# Run the server
uvicorn main:app --reload
```

## API Endpoints

- `GET /` - Health check
- `GET /assignments` - Fetch from Google Classroom and sync
- `GET /assignments/db` - Get assignments from database
- `GET /calendar` - Get calendar events
