// EduERP Backend Server
// Node.js + Express + SQLite

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'eduerp.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('Admin', 'Teacher', 'Student', 'Institution Admin')),
      status TEXT DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Classes table
    db.run(`CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course TEXT NOT NULL,
      time TEXT NOT NULL,
      room TEXT NOT NULL,
      section TEXT NOT NULL,
      teacher_id INTEGER,
      FOREIGN KEY (teacher_id) REFERENCES users(id)
    )`);

    // Students table
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      section TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Attendance records
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      present BOOLEAN DEFAULT 1,
      date DATE DEFAULT CURRENT_DATE,
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Grades
    db.run(`CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course TEXT NOT NULL,
      student_id INTEGER NOT NULL,
      marks INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Settings
    db.run(`CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      attendance_enabled BOOLEAN DEFAULT 1,
      grading_enabled BOOLEAN DEFAULT 1,
      scheduling_enabled BOOLEAN DEFAULT 1,
      communication_enabled BOOLEAN DEFAULT 1,
      grading_system TEXT DEFAULT 'percentage',
      academic_year TEXT,
      default_semester TEXT
    )`);

    // Announcements
    db.run(`CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )`);

    // Insert default data if tables are empty
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
      if (row.count === 0) {
        insertDefaultData();
      }
    });
  });
}

// Insert default demo data
function insertDefaultData() {
  const defaultPassword = bcrypt.hashSync('demo123', 10);
  
  // Insert default users sequentially to get correct IDs
  db.serialize(() => {
    // Insert main users
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['System Admin', 'admin@demo.com', defaultPassword, 'Admin']);
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Prof. Sharma', 'teacher@demo.com', defaultPassword, 'Teacher']);
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Rahul Singh', 'student@demo.com', defaultPassword, 'Student'], function() {
      // Link Rahul Singh (user_id 3) to students table
      db.run("INSERT INTO students (user_id, section) VALUES (?, ?)", [this.lastID, 'BSc CS 1A']);
    });
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['College Manager', 'manager@demo.com', defaultPassword, 'Institution Admin']);

    // Insert additional student users
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Anita Rao', 'anita@demo.com', defaultPassword, 'Student'], function() {
      db.run("INSERT INTO students (user_id, section) VALUES (?, ?)", [this.lastID, 'BSc CS 1A']);
    });
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Vikram Patil', 'vikram@demo.com', defaultPassword, 'Student'], function() {
      db.run("INSERT INTO students (user_id, section) VALUES (?, ?)", [this.lastID, 'BSc CS 1A']);
    });
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Priya Mehta', 'priya@demo.com', defaultPassword, 'Student'], function() {
      db.run("INSERT INTO students (user_id, section) VALUES (?, ?)", [this.lastID, 'BSc CS 1B']);
    });
    
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Arjun Kumar', 'arjun@demo.com', defaultPassword, 'Student'], function() {
      db.run("INSERT INTO students (user_id, section) VALUES (?, ?)", [this.lastID, 'BSc CS 1B']);
    });

    // Insert default classes (teacher_id = 2, which is Prof. Sharma)
    db.run("INSERT INTO classes (course, time, room, section, teacher_id) VALUES (?, ?, ?, ?, ?)",
      ['DBMS', '09:00', 'C-201', 'BSc CS 1A', 2]);
    db.run("INSERT INTO classes (course, time, room, section, teacher_id) VALUES (?, ?, ?, ?, ?)",
      ['OOP', '11:00', 'C-105', 'BSc CS 1A', 2]);
    db.run("INSERT INTO classes (course, time, room, section, teacher_id) VALUES (?, ?, ?, ?, ?)",
      ['Maths', '14:00', 'C-305', 'BSc CS 1B', 2]);

    // Insert default announcements (created_by = 2, which is Prof. Sharma)
    db.run("INSERT INTO announcements (text, created_by) VALUES (?, ?)",
      ['Mid-semester exams will start from 10th Jan.', 2]);
    db.run("INSERT INTO announcements (text, created_by) VALUES (?, ?)",
      ['Submit assignment 2 for DBMS before Friday.', 2]);

    // Insert default settings
    db.run(`INSERT INTO settings (id, attendance_enabled, grading_enabled, scheduling_enabled, 
      communication_enabled, grading_system, academic_year, default_semester) 
      VALUES (1, 1, 1, 1, 1, 'percentage', '2025-2026', '1')`, () => {
      console.log('Default data inserted successfully');
    });
  });
}

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Helper function to run database queries
function dbGet(query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbRun(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

// ==================== ROUTES ====================

// Authentication Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // For demo, accept any password, but in production verify with bcrypt
    // const validPassword = await bcrypt.compare(password, user.password);
    // if (!validPassword) {
    //   return res.status(401).json({ error: 'Invalid credentials' });
    // }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet("SELECT id, name, email, role, status FROM users WHERE id = ?", [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Users Routes
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const users = await dbAll("SELECT id, name, email, role, status FROM users");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { name, email, role, password } = req.body;
    const hashedPassword = bcrypt.hashSync(password || 'default123', 10);

    const result = await dbRun(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role]
    );

    res.status(201).json({ id: result.id, name, email, role, status: 'Active' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status } = req.body;
    await dbRun("UPDATE users SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: 'User status updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Classes Routes
app.get('/api/classes', authenticateToken, async (req, res) => {
  try {
    const classes = await dbAll("SELECT * FROM classes");
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/classes/teacher/:teacherId', authenticateToken, async (req, res) => {
  try {
    const classes = await dbAll("SELECT * FROM classes WHERE teacher_id = ?", [req.params.teacherId]);
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Students Routes
app.get('/api/students', authenticateToken, async (req, res) => {
  try {
    const students = await dbAll(`
      SELECT s.id, s.section, u.name, u.email 
      FROM students s 
      JOIN users u ON s.user_id = u.id
      ORDER BY s.section, u.name
    `);
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/students/section/:section', authenticateToken, async (req, res) => {
  try {
    const students = await dbAll(`
      SELECT s.id, s.section, u.name, u.email 
      FROM students s 
      JOIN users u ON s.user_id = u.id
      WHERE s.section = ?
    `, [req.params.section]);
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Attendance Routes
app.get('/api/attendance/class/:classId', authenticateToken, async (req, res) => {
  try {
    const records = await dbAll(`
      SELECT a.*, s.id as student_id, u.name as student_name
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE a.class_id = ?
    `, [req.params.classId]);
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/attendance', authenticateToken, async (req, res) => {
  try {
    const { classId, attendance } = req.body; // attendance is array of {studentId, present}

    for (const record of attendance) {
      await dbRun(
        "INSERT INTO attendance (class_id, student_id, present) VALUES (?, ?, ?)",
        [classId, record.studentId, record.present ? 1 : 0]
      );
    }

    res.json({ message: 'Attendance saved successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Grades Routes
app.get('/api/grades/course/:course', authenticateToken, async (req, res) => {
  try {
    const grades = await dbAll(`
      SELECT g.*, s.id as student_id, u.name as student_name
      FROM grades g
      JOIN students s ON g.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE g.course = ?
    `, [req.params.course]);
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/grades', authenticateToken, async (req, res) => {
  try {
    const { course, grades } = req.body; // grades is array of {studentId, marks}

    for (const grade of grades) {
      // Check if grade exists, update or insert
      const existing = await dbGet(
        "SELECT id FROM grades WHERE course = ? AND student_id = ?",
        [course, grade.studentId]
      );

      if (existing) {
        await dbRun(
          "UPDATE grades SET marks = ? WHERE id = ?",
          [grade.marks, existing.id]
        );
      } else {
        await dbRun(
          "INSERT INTO grades (course, student_id, marks) VALUES (?, ?, ?)",
          [course, grade.studentId, grade.marks]
        );
      }
    }

    res.json({ message: 'Grades saved successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Settings Routes
app.get('/api/settings', authenticateToken, async (req, res) => {
  try {
    const settings = await dbGet("SELECT * FROM settings WHERE id = 1");
    if (!settings) {
      return res.json({
        attendance: true,
        grading: true,
        scheduling: true,
        communication: true,
        gradingSystem: 'percentage',
        year: '2025-2026',
        semester: '1'
      });
    }
    // Convert database format to frontend format
    res.json({
      attendance: settings.attendance_enabled === 1,
      grading: settings.grading_enabled === 1,
      scheduling: settings.scheduling_enabled === 1,
      communication: settings.communication_enabled === 1,
      gradingSystem: settings.grading_system,
      year: settings.academic_year,
      semester: settings.default_semester
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/settings', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Accept both frontend format (attendance) and database format (attendance_enabled)
    const {
      attendance,
      attendance_enabled,
      grading,
      grading_enabled,
      scheduling,
      scheduling_enabled,
      communication,
      communication_enabled,
      gradingSystem,
      grading_system,
      year,
      academic_year,
      semester,
      default_semester
    } = req.body;

    await dbRun(`
      UPDATE settings SET 
        attendance_enabled = ?,
        grading_enabled = ?,
        scheduling_enabled = ?,
        communication_enabled = ?,
        grading_system = ?,
        academic_year = ?,
        default_semester = ?
      WHERE id = 1
    `, [
      (attendance !== undefined ? attendance : attendance_enabled) ? 1 : 0,
      (grading !== undefined ? grading : grading_enabled) ? 1 : 0,
      (scheduling !== undefined ? scheduling : scheduling_enabled) ? 1 : 0,
      (communication !== undefined ? communication : communication_enabled) ? 1 : 0,
      gradingSystem || grading_system || 'percentage',
      year || academic_year || '2025-2026',
      semester || default_semester || '1'
    ]);

    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Announcements Routes
app.get('/api/announcements', authenticateToken, async (req, res) => {
  try {
    const announcements = await dbAll(`
      SELECT a.*, u.name as created_by_name
      FROM announcements a
      LEFT JOIN users u ON a.created_by = u.id
      ORDER BY a.created_at DESC
      LIMIT 10
    `);
    res.json(announcements.map(a => ({
      text: a.text,
      by: a.created_by_name || 'System'
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Student-specific routes
app.get('/api/attendance/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    
    // Verify student access (students can only see their own data)
    if (req.user.role === 'Student') {
      const student = await dbGet("SELECT user_id FROM students WHERE id = ?", [studentId]);
      if (!student || student.user_id !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const attendance = await dbAll(`
      SELECT 
        c.course,
        COUNT(*) as total,
        SUM(CASE WHEN a.present = 1 THEN 1 ELSE 0 END) as attended
      FROM attendance a
      JOIN classes c ON a.class_id = c.id
      WHERE a.student_id = ?
      GROUP BY c.course
    `, [studentId]);

    res.json(attendance.map(a => ({
      course: a.course,
      attended: a.attended,
      total: a.total,
      percentage: Math.round((a.attended / a.total) * 100)
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/grades/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    
    // Verify student access
    if (req.user.role === 'Student') {
      const student = await dbGet("SELECT user_id FROM students WHERE id = ?", [studentId]);
      if (!student || student.user_id !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const grades = await dbAll(`
      SELECT course, marks
      FROM grades
      WHERE student_id = ?
    `, [studentId]);

    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Manager Reports Routes
app.get('/api/reports/attendance-by-section', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Institution Admin' && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const reports = await dbAll(`
      SELECT 
        s.section,
        COUNT(DISTINCT a.student_id) as total_students,
        COUNT(*) as total_records,
        SUM(CASE WHEN a.present = 1 THEN 1 ELSE 0 END) as present_count,
        ROUND(AVG(CASE WHEN a.present = 1 THEN 100.0 ELSE 0.0 END), 2) as avg_percentage
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      GROUP BY s.section
    `);

    res.json(reports.map(r => ({
      section: r.section,
      average: Math.round(r.avg_percentage)
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reports/grades-by-course', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'Institution Admin' && req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const reports = await dbAll(`
      SELECT 
        course,
        COUNT(*) as total_students,
        ROUND(AVG(marks), 2) as avg_marks
      FROM grades
      GROUP BY course
    `);

    res.json(reports.map(r => ({
      course: r.course,
      average: Math.round(r.avg_marks)
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard Stats
app.get('/api/stats', authenticateToken, async (req, res) => {
  try {
    const totalStudents = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'Student'");
    const totalTeachers = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'Teacher'");
    const totalCourses = await dbGet("SELECT COUNT(DISTINCT course) as count FROM classes");
    const settings = await dbGet("SELECT * FROM settings WHERE id = 1");
    
    const enabledModules = [
      settings?.attendance_enabled,
      settings?.grading_enabled,
      settings?.scheduling_enabled,
      settings?.communication_enabled
    ].filter(Boolean).length;

    res.json({
      students: totalStudents.count,
      teachers: totalTeachers.count,
      courses: totalCourses.count,
      modules: enabledModules
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`EduERP Backend Server running on http://localhost:${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});

