# Installation Guide - EduERP Backend

## Prerequisites

- **Node.js** (version 14 or higher)
- **npm** (comes with Node.js)

## Step-by-Step Installation

### 1. Install Node.js

If you don't have Node.js installed:

- **Windows/Mac**: Download from [nodejs.org](https://nodejs.org/)
- **Linux**: 
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

Verify installation:
```bash
node --version
npm --version
```

### 2. Install Backend Dependencies

Navigate to your project directory and run:

```bash
npm install
```

This will install all required packages:
- express (web framework)
- cors (cross-origin resource sharing)
- sqlite3 (database)
- jsonwebtoken (authentication)
- bcryptjs (password hashing)
- dotenv (environment variables)
- nodemon (development tool)

### 3. Configure Environment (Optional)

Copy `.env.example` to `.env` and update if needed:

```bash
# On Windows (PowerShell)
Copy-Item .env.example .env

# On Mac/Linux
cp .env.example .env
```

Edit `.env` and change `JWT_SECRET` to a strong random string.

### 4. Start the Server

**Development mode** (auto-restarts on file changes):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

You should see:
```
Connected to SQLite database
Default data inserted
EduERP Backend Server running on http://localhost:3000
API endpoints available at http://localhost:3000/api
```

### 5. Test the Backend

Open your browser and visit:
- `http://localhost:3000/api/stats` (will require authentication)

Or test with curl:
```bash
# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"any"}'
```

## Troubleshooting

### Port Already in Use

If port 3000 is already in use:

1. Change the port in `server.js`:
   ```javascript
   const PORT = process.env.PORT || 3001;
   ```

2. Or set environment variable:
   ```bash
   # Windows
   set PORT=3001
   npm start
   
   # Mac/Linux
   PORT=3001 npm start
   ```

### Database Errors

If you get database errors:

1. Delete `eduerp.db` file
2. Restart the server
3. The database will be recreated automatically

### Module Not Found Errors

If you see "Cannot find module" errors:

```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Windows-specific Issues

If `npm run dev` doesn't work on Windows:

1. Install nodemon globally:
   ```bash
   npm install -g nodemon
   ```

2. Or use:
   ```bash
   node server.js
   ```

## Next Steps

1. ✅ Backend is running
2. 📖 Read `FRONTEND_INTEGRATION.md` to connect your HTML frontend
3. 🧪 Test API endpoints using Postman or curl
4. 🔒 Update JWT_SECRET for production use

## Default Login Credentials

For testing, use any of these emails (password: any):

- `admin@demo.com` - Admin
- `teacher@demo.com` - Teacher
- `student@demo.com` - Student
- `manager@demo.com` - Institution Admin

## API Documentation

See `BACKEND_SETUP.md` for complete API documentation.

