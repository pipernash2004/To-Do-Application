# Full-Stack To-Do Application with JWT Authentication

## Overview
A modern, full-stack web application featuring user authentication and todo management. Built with FastAPI (Python) backend and React TypeScript frontend, featuring JWT token-based authentication, protected routes, and a clean, professional UI inspired by GitHub and Notion's authentication flows.

## Recent Changes (November 6, 2025)
- Initial project setup with FastAPI backend and React TypeScript frontend
- Implemented JWT authentication system with secure password hashing
- Created user registration and login endpoints
- Built protected API endpoints for todo CRUD operations
- Developed React components for authentication and todo management
- Configured TailwindCSS with custom color palette
- Set up CORS middleware and request/error logging
- Configured workflows for development environment

## Project Architecture

### Backend (FastAPI)
- **Location**: `backend/`
- **Framework**: FastAPI with Uvicorn ASGI server
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **Port**: 8000 (internal)

#### Key Files:
- `main.py`: FastAPI application with all API endpoints
- `models.py`: SQLAlchemy database models (User, Todo)
- `schemas.py`: Pydantic schemas for request/response validation
- `auth.py`: JWT authentication utilities and dependencies
- `database.py`: Database connection and session management

### Frontend (React + TypeScript)
- **Location**: `frontend/`
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS with custom color palette
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios
- **Port**: 5000 (public-facing)

#### Key Files:
- `src/App.tsx`: Main application with routing configuration
- `src/context/AuthContext.tsx`: Authentication state management
- `src/services/api.ts`: API service with axios interceptors
- `src/components/Login.tsx`: Login form component
- `src/components/Register.tsx`: Registration form component
- `src/components/TodoList.tsx`: Todo management UI
- `src/components/ProtectedRoute.tsx`: Route guard for authentication

## Features

### Authentication
- User registration with email validation
- Secure login with JWT token generation
- Password hashing using bcrypt
- Token-based session management
- Protected routes on both frontend and backend
- Automatic token verification and refresh
- Logout functionality

### Todo Management
- Create todos with title and optional description
- Mark todos as complete/incomplete
- Delete todos
- View all user's todos
- Real-time UI updates

### Security
- JWT token authentication
- Secure password hashing with bcrypt
- CORS configuration for cross-origin requests
- Protected API endpoints with token verification
- Request and error logging for monitoring

## Design System

### Color Palette
- **Primary**: #0066CC (Professional blue)
- **Secondary**: #F8F9FA (Light background)
- **Accent**: #28A745 (Success green)
- **Error**: #DC3545 (Alert red)
- **Text**: #212529 (Dark grey)
- **Border**: #DEE2E6 (Light border)

### Typography
- Font Family: Inter, System UI
- Professional and clean design
- Card-based form layouts
- 16px padding, 8px border radius
- Responsive grid layout

## Development

### Running the Application
The application uses a single workflow that starts both backend and frontend:
```bash
bash start.sh
```

This starts:
- FastAPI backend on port 8000
- React frontend on port 5000 (publicly accessible)

### Environment Variables
Required environment variables (automatically set in Replit):
- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: JWT signing secret
- `ALGORITHM`: JWT algorithm (default: HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time (default: 30)

### Database
- PostgreSQL database provided by Replit
- Tables: `users`, `todos`
- Automatic table creation on startup
- No migrations needed for initial setup

## API Endpoints

### Authentication
- `POST /api/auth/register`: Register new user
- `POST /api/auth/login`: Login and get JWT token
- `GET /api/auth/me`: Get current user info (protected)

### Todos
- `GET /api/todos`: Get all todos for current user (protected)
- `POST /api/todos`: Create new todo (protected)
- `GET /api/todos/{id}`: Get specific todo (protected)
- `PUT /api/todos/{id}`: Update todo (protected)
- `DELETE /api/todos/{id}`: Delete todo (protected)

## User Preferences
- Professional, minimal design aesthetic
- Inspired by GitHub and Notion authentication flows
- Focus on clean, functional UI
- Secure authentication practices
- RESTful API design patterns

## Technology Stack
- **Backend**: Python 3.11, FastAPI, SQLAlchemy, PostgreSQL
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Authentication**: JWT, bcrypt
- **Database**: PostgreSQL (Replit-managed)
- **Development**: Uvicorn (backend), Vite (frontend)
