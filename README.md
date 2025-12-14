# School Management System

A full-stack School Management System with Role-Based Authentication built with React, Node.js, Express, and PostgreSQL.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL with Sequelize ORM
- **Authentication:** JWT (JSON Web Tokens)
- **Frontend:** React (to be added)

## Features

### User Roles

- **Admin** - Full system access
- **Teacher** - Manage classes, grades, attendance
- **Student** - View grades, attendance, schedule
- **Parent** - View child's academic progress

### Core Modules

- ✅ User Authentication (Register, Login, JWT)
- ✅ Role-Based Access Control
- ✅ Student Management
- ✅ Teacher Management
- ✅ Class Management
- ✅ Subject Management
- ✅ Grade Management
- ✅ Attendance Tracking
- ✅ Parent-Student Linking

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)

### Backend Setup

1. Navigate to backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` file from example:

   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your PostgreSQL credentials:

   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=school_management
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_secret_key
   ```

5. Create the database:

   ```bash
   createdb school_management
   ```

6. Start the server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:8080`

## API Endpoints

### Authentication

| Method | Endpoint                    | Description              |
| ------ | --------------------------- | ------------------------ |
| POST   | `/api/auth/register`        | Register new user        |
| POST   | `/api/auth/login`           | Login user               |
| GET    | `/api/auth/profile`         | Get current user profile |
| PUT    | `/api/auth/change-password` | Change password          |

### Users (Admin only)

| Method | Endpoint                    | Description         |
| ------ | --------------------------- | ------------------- |
| GET    | `/api/users`                | Get all users       |
| GET    | `/api/users/dashboard`      | Get dashboard stats |
| GET    | `/api/users/:id`            | Get user by ID      |
| PUT    | `/api/users/:id`            | Update user         |
| PATCH  | `/api/users/:id/deactivate` | Deactivate user     |
| DELETE | `/api/users/:id`            | Delete user         |

### Students

| Method | Endpoint                       | Description         |
| ------ | ------------------------------ | ------------------- |
| GET    | `/api/students`                | Get all students    |
| GET    | `/api/students/:id`            | Get student details |
| PUT    | `/api/students/:id`            | Update student      |
| POST   | `/api/students/enroll`         | Enroll in class     |
| GET    | `/api/students/:id/grades`     | Get student grades  |
| GET    | `/api/students/:id/attendance` | Get attendance      |

### Classes

| Method | Endpoint                    | Description          |
| ------ | --------------------------- | -------------------- |
| GET    | `/api/classes`              | Get all classes      |
| POST   | `/api/classes`              | Create class         |
| GET    | `/api/classes/:id`          | Get class details    |
| PUT    | `/api/classes/:id`          | Update class         |
| DELETE | `/api/classes/:id`          | Delete class         |
| POST   | `/api/classes/:id/subjects` | Add subject to class |

### Academic

| Method | Endpoint                        | Description          |
| ------ | ------------------------------- | -------------------- |
| GET    | `/api/academic/subjects`        | Get all subjects     |
| POST   | `/api/academic/subjects`        | Create subject       |
| POST   | `/api/academic/grades`          | Create grade         |
| PUT    | `/api/academic/grades/:id`      | Update grade         |
| POST   | `/api/academic/attendance`      | Mark attendance      |
| POST   | `/api/academic/attendance/bulk` | Bulk mark attendance |

## Sample API Requests

### Register Admin User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@school.com",
    "password": "admin123",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin"
  }'
```

### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@school.com",
    "password": "admin123"
  }'
```

## License

MIT
