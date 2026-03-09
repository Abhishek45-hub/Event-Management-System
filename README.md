# Event Management System

Full-stack Event Management System using React, Node.js/Express, and MySQL with JWT-based role authentication.

## Tech Stack

- Frontend: React (Vite), React Router, Axios
- Backend: Node.js, Express.js, JWT, bcryptjs, mysql2
- Database: MySQL (`event_management`)

## Project Structure

```text
Event_management/
  backend/
    src/
      config/db.js
      middleware/auth.js
      routes/
        authRoutes.js
        eventRoutes.js
        adminRoutes.js
      server.js
    schema.sql
    .env.example
  frontend/
    src/
      api/client.js
      components/
      context/
      pages/
      App.jsx
      main.jsx
      index.css
    .env.example
```

## Database Setup

1. Make sure MySQL is running.
2. Create schema and seed default admin:

```sql
SOURCE /absolute/path/to/Event_management/backend/schema.sql;
```

Default admin credentials:

- Email: `admin@event.com`
- Password: `Admin@123`

## Backend Setup

1. Go to backend folder:

```bash
cd backend
```

2. Create env file:

```bash
copy .env.example .env
```

3. Update `.env` values:

- `DB_HOST`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME=event_management`
- `JWT_SECRET`

4. Run backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

## Frontend Setup

1. Go to frontend folder:

```bash
cd frontend
```

2. Create env file:

```bash
copy .env.example .env
```

3. Run frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Features

- Student signup and login
- JWT auth + bcrypt password hashing
- Role-based access (`admin`, `student`)
- Admin dashboard:
  - Create, update, delete events
  - View registrations and system stats
- Student dashboard:
  - View available events
  - Register for events
  - View own registrations
- Full frontend-backend-database flow

## API Overview

### Auth

- `POST /api/auth/signup` (student signup)
- `POST /api/auth/login`
- `GET /api/auth/me`

### Events

- `GET /api/events` (authenticated)
- `GET /api/events/:id` (authenticated)
- `POST /api/events` (admin)
- `PUT /api/events/:id` (admin)
- `DELETE /api/events/:id` (admin)
- `POST /api/events/:id/register` (student)
- `GET /api/events/student/my-registrations/list` (student)

### Admin

- `GET /api/admin/dashboard-stats` (admin)
- `GET /api/admin/participants` (admin)

## Notes

- Students cannot create, edit, or delete events.
- Admin has full event and participation visibility.
- Use a strong JWT secret and rotate credentials for production.
