# Academic Automation Assistant

A full-stack web application for managing academic assignments and calendar events from Google Classroom and Google Calendar.

## Features

- 🔐 **Secure Google OAuth2 Authentication** - Safe login with Google Classroom and Calendar
- 📋 **Assignment Management** - View, sync, and track assignments from Google Classroom
- 📅 **Calendar Integration** - Manage events and due dates across platforms
- 💾 **Local Database** - Store and retrieve assignments offline
- 🎨 **Modern UI** - Clean, responsive interface with Material Design
- ⚡ **Real-time Sync** - Keep assignments up-to-date with Google Classroom

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **MySQL** - Relational database for data persistence
- **Google APIs** - Integration with Google Classroom and Calendar
- **Pydantic** - Data validation and serialization

### Frontend
- **React 18** - Modern JavaScript UI library
- **Material-UI** - Professional component library
- **Axios** - HTTP client for API calls
- **React Router** - Client-side navigation

## Prerequisites

- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- Google OAuth credentials (follow [Google Cloud setup guide](https://cloud.google.com/docs/authentication/oauth2))

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ManageIT
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your:
- Google OAuth Client ID and Secret
- Database credentials
- API URL configuration

### 3. Database Setup

#### Option 1: Using Docker (Recommended)
```bash
docker-compose up -d mysql
```

#### Option 2: Using Local MySQL (XAMPP/WAMP)
1. Start MySQL in XAMPP control panel
2. Set root password to `secure_root_password` (or update `.env` accordingly)
3. Import the schema:
   - Open phpMyAdmin in XAMPP
   - Create database `academic_assistant` (if not auto-created)
   - Import `database/schema.sql`

Or via command line:
```bash
mysql -u root -p < database/schema.sql
```

### 4. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload
```

The backend will be available at `http://localhost:8000`

### 5. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will be available at `http://localhost:3000`

## Docker Setup (Optional)

For easy deployment, use Docker Compose:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- MySQL: localhost:3306

## API Documentation

Once the backend is running, interactive API docs are available at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Key Endpoints

- `GET /` - Health check
- `GET /assignments` - Fetch and sync assignments from Google Classroom
- `GET /db/assignments` - Get assignments from local database
- `GET /calendar` - Fetch calendar events (coming soon)

## Project Structure

```
ManageIT/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration management
│   ├── database.py          # Database connection logic
│   ├── services.py          # Google API integration
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile           # Backend container configuration
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── context/         # React Context for state management
│   │   ├── services/        # API client and utilities
│   │   ├── utils/           # Helper functions
│   │   └── App.js           # Main app component
│   ├── package.json         # Node dependencies
│   └── Dockerfile           # Frontend container configuration
├── database/
│   └── schema.sql           # Database schema and initialization
├── docker-compose.yml       # Docker Compose configuration
├── .env.example             # Environment variables template
└── README.md               # This file
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Code Quality

The project follows these standards:
- **Python**: PEP 8 with Black formatter
- **JavaScript**: ESLint with Prettier
- **API**: OpenAPI/Swagger documentation

## Environment Variables

See `.env.example` for all available configuration options:

- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - Database connection
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` - Google OAuth credentials
- `CORS_ORIGINS` - Allowed frontend origins
- `LOG_LEVEL` - Logging verbosity (INFO, DEBUG, ERROR)

## Security

- ✅ Environment variable for sensitive credentials
- ✅ CORS protection
- ✅ Input validation with Pydantic
- ✅ Secure OAuth2 authentication
- ✅ SQL injection prevention with parameterized queries
- ✅ HTTPS ready (use reverse proxy in production)

## Production Deployment

For production, ensure:

1. Set `DEBUG=False` in environment
2. Use a production WSGI server (Gunicorn, uWSGI)
3. Enable HTTPS with SSL certificates
4. Use environment variables for all secrets
5. Set up database backups
6. Configure proper logging and monitoring
7. Use a reverse proxy (Nginx, Apache)

Example production startup:
```bash
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running and accessible
- Check credentials in `.env` file
- Verify database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### Google OAuth Not Working
- Verify Google OAuth credentials are correct
- Check CORS_ORIGINS includes your frontend URL
- Ensure callback URL matches Google Cloud configuration

### Port Already in Use
- Change ports in `.env` and `docker-compose.yml`
- Or stop the service using the port: `lsof -ti:8000 | xargs kill -9`

## Contributing

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open a Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check existing GitHub issues
2. Create a new issue with detailed information
3. Include error logs and environment details

## Roadmap

- [ ] Calendar event synchronization
- [ ] Assignment submission tracking
- [ ] Grading analytics and visualization
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Advanced filtering and search
- [ ] Collaboration features

## Changelog

### v1.0.0 (Current)
- Initial release
- Google Classroom integration
- Assignment management
- Material Design UI
- Docker support
