# 🚀 Quick Start - EduERP Backend

## Install & Run (3 Steps)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Server
```bash
npm run dev
```

### 3. Test It Works
Open browser: `http://localhost:3000/api/stats`

Or test login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@demo.com\",\"password\":\"any\"}"
```

## ✅ That's It!

Your backend is now running on `http://localhost:3000`

## 📝 Next Steps

1. **Connect Frontend**: Read `FRONTEND_INTEGRATION.md`
2. **Full Setup**: Read `INSTALL.md` for detailed instructions
3. **API Docs**: Check `BACKEND_SETUP.md` for all endpoints

## 🔑 Default Login

- Email: `admin@demo.com` (or `teacher@demo.com`, `student@demo.com`, `manager@demo.com`)
- Password: `any` (for demo purposes)

## 🐛 Problems?

- **Port in use?** Change `PORT` in `server.js` to `3001`
- **Database error?** Delete `eduerp.db` and restart
- **Module errors?** Run `npm install` again

## 📡 API Base URL

All API calls use: `http://localhost:3000/api`

Example endpoints:
- `POST /api/auth/login` - Login
- `GET /api/users` - Get users (Admin only)
- `GET /api/classes` - Get classes
- `GET /api/students` - Get students
- `POST /api/attendance` - Mark attendance
- `POST /api/grades` - Save grades

See `BACKEND_SETUP.md` for complete list.

