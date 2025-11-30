# Frontend Integration Guide

This guide shows how to connect your existing HTML frontend to the backend API.

## Step 1: Update Your HTML File

Add this API configuration at the top of your `<script>` section:

```javascript
// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';
let authToken = null;

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
      ...options.headers
    }
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}
```

## Step 2: Update Login Function

Replace your existing login logic:

```javascript
// OLD CODE (remove this):
document.getElementById("loginForm").addEventListener("submit", e=>{
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const found = users.find(u=>u.email===email);
  // ... rest of old code
});

// NEW CODE (replace with this):
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: { email, password }
    });

    authToken = response.token;
    localStorage.setItem('token', authToken);
    currentUser = response.user;

    document.getElementById("currentRole").textContent = "Role: " + currentUser.role;
    document.getElementById("currentUser").textContent = "User: " + currentUser.name;
    document.getElementById("loginScreen").style.display = "none";

    buildMenu();
    await loadAllData();
    renderStats();
  } catch (error) {
    alert("Login failed: " + error.message);
  }
});
```

## Step 3: Load Data from Backend

Replace dummy data loading with API calls:

```javascript
// Function to load all data from backend
async function loadAllData() {
  try {
    // Load users (if admin)
    if (currentUser?.role === 'Admin') {
      users = await apiCall('/users');
      renderUsersTable();
    }

    // Load classes
    classes = await apiCall('/classes');
    renderTeacherClasses();
    renderAttendanceUI();

    // Load students
    students = await apiCall('/students');
    
    // Load settings
    const settingsData = await apiCall('/settings');
    Object.assign(settings, settingsData);

    // Load stats
    const stats = await apiCall('/stats');
    document.getElementById("statStudents").textContent = stats.students;
    document.getElementById("statTeachers").textContent = stats.teachers;
    document.getElementById("statCourses").textContent = stats.courses;
    document.getElementById("statModules").textContent = stats.modules;

    renderGradeUI();
    renderStudentView();
    renderManagerReports();
  } catch (error) {
    console.error('Error loading data:', error);
  }
}
```

## Step 4: Update Attendance Saving

```javascript
// Replace the save attendance function
document.getElementById("saveAttendanceBtn").addEventListener("click", async () => {
  try {
    const classId = parseInt(document.getElementById("attClassSelect").value, 10);
    const checkboxes = document.querySelectorAll("#attTableBody input[type=checkbox]");
    
    const attendance = Array.from(checkboxes).map(cb => ({
      studentId: parseInt(cb.dataset.stu, 10),
      present: cb.checked
    }));

    await apiCall('/attendance', {
      method: 'POST',
      body: { classId, attendance }
    });

    alert("Attendance saved successfully!");
  } catch (error) {
    alert("Error saving attendance: " + error.message);
  }
});
```

## Step 5: Update Grades Saving

```javascript
// Replace the save grades function
document.getElementById("saveGradesBtn").addEventListener("click", async () => {
  try {
    const course = document.getElementById("gradeCourseSelect").value;
    const inputs = document.querySelectorAll("#gradeTableBody input[type=number]");
    
    const grades = Array.from(inputs).map(inp => ({
      studentId: parseInt(inp.dataset.stu, 10),
      marks: parseInt(inp.value || "0", 10)
    }));

    await apiCall('/grades', {
      method: 'POST',
      body: { course, grades }
    });

    alert("Grades saved successfully!");
  } catch (error) {
    alert("Error saving grades: " + error.message);
  }
});
```

## Step 6: Update User Management

```javascript
// Update add user form
document.getElementById("addUserForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("addUserName").value.trim();
  const email = document.getElementById("addUserEmail").value.trim();
  const role = document.getElementById("addUserRole").value;
  const password = 'default123'; // In production, add password field

  try {
    await apiCall('/users', {
      method: 'POST',
      body: { name, email, role, password }
    });

    e.target.reset();
    users = await apiCall('/users');
    renderUsersTable();
    renderStats();
    alert("User added successfully!");
  } catch (error) {
    alert("Error adding user: " + error.message);
  }
});

// Update block user function
async function blockUser(id) {
  try {
    const user = users.find(u => u.id === id);
    const newStatus = user.status === "Active" ? "Blocked" : "Active";
    
    await apiCall(`/users/${id}/status`, {
      method: 'PUT',
      body: { status: newStatus }
    });

    users = await apiCall('/users');
    renderUsersTable();
  } catch (error) {
    alert("Error updating user: " + error.message);
  }
}
```

## Step 7: Update Settings

```javascript
// Update settings form
document.getElementById("settingsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  
  try {
    await apiCall('/settings', {
      method: 'PUT',
      body: {
        attendance_enabled: document.getElementById("setAttendance").checked,
        grading_enabled: document.getElementById("setGrading").checked,
        scheduling_enabled: document.getElementById("setScheduling").checked,
        communication_enabled: document.getElementById("setCommunication").checked,
        grading_system: document.getElementById("setGradingSystem").value,
        academic_year: document.getElementById("setYear").value,
        default_semester: document.getElementById("setSemester").value
      }
    });

    alert("Settings saved successfully!");
    renderStats();
  } catch (error) {
    alert("Error saving settings: " + error.message);
  }
});
```

## Step 8: Handle Token on Page Load

Add this to check for existing token:

```javascript
// Check for existing token on page load
window.addEventListener('DOMContentLoaded', async () => {
  const savedToken = localStorage.getItem('token');
  if (savedToken) {
    authToken = savedToken;
    try {
      const user = await apiCall('/auth/me');
      currentUser = user;
      document.getElementById("currentRole").textContent = "Role: " + currentUser.role;
      document.getElementById("currentUser").textContent = "User: " + currentUser.name;
      document.getElementById("loginScreen").style.display = "none";
      buildMenu();
      await loadAllData();
      renderStats();
    } catch (error) {
      localStorage.removeItem('token');
      authToken = null;
    }
  } else {
    renderStats();
  }
});
```

## Step 9: Update Logout

```javascript
document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  authToken = null;
  localStorage.removeItem('token');
  document.getElementById("loginScreen").style.display = "flex";
});
```

## Step 10: Update renderAttendanceUI to Load from Backend

```javascript
async function renderAttendanceUI() {
  const classSelect = document.getElementById("attClassSelect");
  const attBody = document.getElementById("attTableBody");
  
  classSelect.innerHTML = "";
  classes.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.course + " - " + c.section;
    classSelect.appendChild(opt);
  });

  async function buildTable() {
    attBody.innerHTML = "";
    const selectedClassId = parseInt(classSelect.value, 10);
    const selectedClass = classes.find(c => c.id === selectedClassId);
    if (!selectedClass) return;

    try {
      // Load students for this section from backend
      const sectionStudents = await apiCall(`/students/section/${selectedClass.section}`);
      
      if (sectionStudents.length === 0) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="4" style="text-align:center;">No students found for this section.</td>`;
        attBody.appendChild(tr);
        return;
      }

      sectionStudents.forEach(s => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${s.id}</td>
          <td>${s.name}</td>
          <td>${s.section}</td>
          <td><input type="checkbox" data-stu="${s.id}" checked /></td>
        `;
        attBody.appendChild(tr);
      });
    } catch (error) {
      console.error('Error loading students:', error);
    }
  }

  await buildTable();
  classSelect.onchange = buildTable;
}
```

## Testing

1. Start the backend server: `npm run dev`
2. Open your HTML file in a browser
3. Login with: `admin@demo.com` / any password
4. Test all features

## CORS Note

If you're opening the HTML file directly (file://), you'll need to:
- Either serve the HTML file through a local server (use `python -m http.server` or `npx serve`)
- Or update CORS settings in `server.js` to allow your origin

## Production Considerations

1. Change JWT_SECRET to a strong random string
2. Enable password verification (uncomment bcrypt.compare in login)
3. Add input validation
4. Use HTTPS
5. Add rate limiting
6. Implement proper error handling
7. Add loading indicators in UI

