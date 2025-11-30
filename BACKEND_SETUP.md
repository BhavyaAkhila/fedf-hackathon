# Backend Setup Guide for EduERP

This guide will help you set up a backend server for your EduERP application.

## Table of Contents
1. [Technology Stack Options](#technology-stack-options)
2. [Quick Start with Node.js/Express](#quick-start-with-nodejsexpress)
3. [Database Setup](#database-setup)
4. [API Endpoints](#api-endpoints)
5. [Connecting Frontend to Backend](#connecting-frontend-to-backend)
6. [Alternative Backend Options](#alternative-backend-options)

---

## Technology Stack Options

### Recommended for Beginners:
- **Backend**: Node.js + Express.js
- **Database**: SQLite (for development) or PostgreSQL (for production)
- **Authentication**: JWT (JSON Web Tokens)

### Alternative Options:
- **Python**: Flask or Django
- **Java**: Spring Boot
- **PHP**: Laravel
- **Database**: MySQL, MongoDB, PostgreSQL

---

## Quick Start with Node.js/Express

### Step 1: Initialize Node.js Project

```bash
# Create a new directory for backend
mkdir eduerp-backend
cd eduerp-backend

# Initialize npm project
npm init -y

# Install dependencies
npm install express cors dotenv jsonwebtoken bcryptjs
npm install --save-dev nodemon

# For SQLite (easy to start)
npm install sqlite3

# OR for PostgreSQL
npm install pg
```

### Step 2: Project Structure

```
eduerp-backend/
├── server.js          # Main server file
├── config/
│   └── database.js    # Database connection
├── routes/
│   ├── auth.js        # Authentication routes
│   ├── users.js       # User management routes
│   ├── attendance.js  # Attendance routes
│   ├── grades.js      # Grades routes
│   └── classes.js     # Classes routes
├── models/
│   └── (database models)
├── middleware/
│   └── auth.js        # Authentication middleware
└── .env               # Environment variables
```

### Step 3: Create package.json scripts

Add to `package.json`:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

---

## Database Setup

### SQLite Schema (Simple Start)

```sql
-- Users table
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Admin', 'Teacher', 'Student', 'Institution Admin')),
    status TEXT DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Classes table
CREATE TABLE classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course TEXT NOT NULL,
    time TEXT NOT NULL,
    room TEXT NOT NULL,
    section TEXT NOT NULL,
    teacher_id INTEGER,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Students table
CREATE TABLE students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    section TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Attendance records
CREATE TABLE attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    present BOOLEAN DEFAULT 1,
    date DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Grades
CREATE TABLE grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course TEXT NOT NULL,
    student_id INTEGER NOT NULL,
    marks INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Settings
CREATE TABLE settings (
    id INTEGER PRIMARY KEY,
    attendance_enabled BOOLEAN DEFAULT 1,
    grading_enabled BOOLEAN DEFAULT 1,
    scheduling_enabled BOOLEAN DEFAULT 1,
    communication_enabled BOOLEAN DEFAULT 1,
    grading_system TEXT DEFAULT 'percentage',
    academic_year TEXT,
    default_semester TEXT
);

-- Announcements
CREATE TABLE announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (Admin only)
- `POST /api/users` - Create new user (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Block/Delete user (Admin only)

### Classes
- `GET /api/classes` - Get all classes
- `GET /api/classes/teacher/:teacherId` - Get teacher's classes
- `POST /api/classes` - Create class (Admin/Teacher)

### Students
- `GET /api/students` - Get all students
- `GET /api/students/section/:section` - Get students by section
- `POST /api/students` - Create student

### Attendance
- `GET /api/attendance/class/:classId` - Get attendance for a class
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance/student/:studentId` - Get student attendance

### Grades
- `GET /api/grades/course/:course` - Get grades for a course
- `POST /api/grades` - Save grades
- `GET /api/grades/student/:studentId` - Get student grades

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings (Admin only)

---

## Connecting Frontend to Backend

### Step 1: Update Frontend to use API calls

Replace the dummy data with API calls using `fetch()` or `axios`.

### Step 2: Add API base URL

Create a config file or add to your HTML:
```javascript
const API_BASE_URL = 'http://localhost:3000/api';
```

### Step 3: Example API call function

```javascript
async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers
    }
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  return response.json();
}
```

---

## Alternative Backend Options

### Python Flask Example
```python
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/api/users', methods=['GET'])
def get_users():
    # Your logic here
    return jsonify(users)

if __name__ == '__main__':
    app.run(port=5000, debug=True)
```

### PHP Laravel
- Use Laravel's built-in authentication
- Create models and controllers
- Use Eloquent ORM for database

---

## Next Steps

1. Choose your backend technology
2. Set up the database
3. Create API endpoints
4. Update frontend to call APIs
5. Add authentication/authorization
6. Test all endpoints
7. Deploy to production

---

## Security Considerations

1. **Always hash passwords** (use bcrypt)
2. **Use JWT tokens** for authentication
3. **Validate all inputs** on backend
4. **Use HTTPS** in production
5. **Implement rate limiting**
6. **Add CORS properly** (don't allow all origins)
7. **Sanitize database queries** (prevent SQL injection)

---

## Deployment Options

- **Heroku**: Easy deployment for Node.js
- **Vercel/Netlify**: For frontend, use serverless functions
- **AWS/Azure/GCP**: For scalable production deployment
- **DigitalOcean**: Simple VPS hosting

---

For a complete working example, see the `server.js` file in this directory.

