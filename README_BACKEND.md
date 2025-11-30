# EduERP Backend - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 3. Test the API

Open your browser and go to:
- `http://localhost:3000/api/stats` (should return JSON)

Or use curl:
```bash
curl http://localhost:3000/api/stats
```

## 📁 Files Created

- **`server.js`** - Main backend server with all API endpoints
- **`package.json`** - Dependencies and scripts
- **`BACKEND_SETUP.md`** - Detailed setup guide
- **`FRONTEND_INTEGRATION.md`** - How to connect your HTML frontend

## 🔑 Default Login Credentials

For demo purposes, you can login with any of these emails (password: any):

- `admin@demo.com` - Admin role
- `teacher@demo.com` - Teacher role  
- `student@demo.com` - Student role
- `manager@demo.com` - Institution Admin role

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `PUT /api/users/:id/status` - Update user status

### Classes
- `GET /api/classes` - List all classes
- `GET /api/classes/teacher/:teacherId` - Get teacher's classes

### Students
- `GET /api/students` - List all students
- `GET /api/students/section/:section` - Get students by section

### Attendance
- `GET /api/attendance/class/:classId` - Get attendance for class
- `POST /api/attendance` - Mark attendance

### Grades
- `GET /api/grades/course/:course` - Get grades for course
- `POST /api/grades` - Save grades

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings (Admin only)

### Dashboard
- `GET /api/stats` - Get dashboard statistics

## 🔧 Next Steps

1. **Read `FRONTEND_INTEGRATION.md`** to connect your HTML frontend
2. **Read `BACKEND_SETUP.md`** for detailed information
3. **Test the API** using Postman or curl
4. **Update your frontend** to use the API endpoints

## 🐛 Troubleshooting

### Port already in use?
Change the port in `server.js`:
```javascript
const PORT = process.env.PORT || 3001; // Change to 3001
```

### Database errors?
Delete `eduerp.db` and restart the server - it will recreate the database.

### CORS errors?
Make sure your frontend is served from a web server, not opened as `file://`

## 📝 Example API Call

```javascript
// Login
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@demo.com',
    password: 'any'
  })
})
.then(res => res.json())
.then(data => {
  console.log('Token:', data.token);
  console.log('User:', data.user);
});
```

## 🔒 Security Notes

⚠️ **For Production:**
- Change `JWT_SECRET` in `server.js` to a strong random string
- Enable password verification (uncomment bcrypt.compare)
- Use HTTPS
- Add rate limiting
- Validate all inputs
- Use environment variables for secrets

## 📚 Need Help?

- Check `BACKEND_SETUP.md` for detailed setup
- Check `FRONTEND_INTEGRATION.md` for frontend connection
- Review `server.js` comments for code explanations

