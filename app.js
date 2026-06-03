/* ==========================================================
   T@ZUL'S CARE Student Portal
   Frontend-only demo version for VS Code.
   Data is saved in browser localStorage.
   For real school use, connect backend + database + secure auth.
========================================================== */

const DB_KEY = "tazuls_care_portal_v1";
const SESSION_KEY = "tazuls_care_session_v1";

const $ = (selector) => document.querySelector(selector);

function uid(prefix = "ID") {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}


const CLASS_CATEGORIES = ["Class 6", "Class 7", "Class 8", "Class 9", "SSC"];

function normalizeClassName(className = "") {
  const value = String(className).trim();
  if (!value) return "Not Assigned";
  if (value.toLowerCase() === "class 10" || value.toLowerCase() === "ten" || value.toLowerCase() === "ssc") return "SSC";
  return value;
}

function classOptions(selected = "") {
  const selectedClass = normalizeClassName(selected);
  return CLASS_CATEGORIES
    .map(className => `<option value="${className}" ${className === selectedClass ? "selected" : ""}>${className}</option>`)
    .join("");
}

function getStudentsByClass(className = "Class 6") {
  const target = normalizeClassName(className);
  return db.students.filter(student => normalizeClassName(student.className) === target);
}


const ROUTINE_DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function dayOptions(selected = "") {
  return ROUTINE_DAYS
    .map(day => `<option value="${day}" ${day === selected ? "selected" : ""}>${day}</option>`)
    .join("");
}

function getPdfSheetsByClass(className = "Class 6") {
  const target = normalizeClassName(className);
  return (db.pdfSheets || []).filter(sheet => normalizeClassName(sheet.className) === target);
}

function getRoutinesByClass(className = "Class 6") {
  const target = normalizeClassName(className);
  return (db.classRoutines || [])
    .filter(item => normalizeClassName(item.className) === target)
    .sort((a, b) => {
      const dayDiff = ROUTINE_DAYS.indexOf(a.day) - ROUTINE_DAYS.indexOf(b.day);
      if (dayDiff) return dayDiff;
      return String(a.startTime || "").localeCompare(String(b.startTime || ""));
    });
}

function getClassPdfCount(className = "Class 6") {
  return getPdfSheetsByClass(className).length;
}

function getClassRoutineCount(className = "Class 6") {
  return getRoutinesByClass(className).length;
}

function getClassDataSummary(className = "Class 6") {
  const students = getStudentsByClass(className);
  const ids = students.map(student => student.id);

  const attendance = db.attendance.filter(item => ids.includes(item.studentId));
  const weeklyExams = db.weeklyExams.filter(item => ids.includes(item.studentId));
  const annualResults = db.annualResults.filter(item => ids.includes(item.studentId));
  const documents = db.documents.filter(item => ids.includes(item.studentId));
  const pdfSheets = getPdfSheetsByClass(className);
  const classRoutines = getRoutinesByClass(className);
  const fees = db.fees.filter(item => ids.includes(item.studentId));

  const totalPaid = fees.reduce((sum, item) => sum + Number(item.amountPaid || 0), 0);
  const totalDue = fees.reduce((sum, item) => sum + Number(item.amountDue || 0), 0);
  const totalBalance = fees.reduce((sum, item) => sum + getFeeBalance(item), 0);

  return {
    students,
    attendance,
    weeklyExams,
    annualResults,
    documents,
    pdfSheets,
    classRoutines,
    fees,
    totalPaid,
    totalDue,
    totalBalance
  };
}

function formatDate(value) {
  if (!value) return "N/A";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getInitials(name = "Student") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join("") || "ST";
}

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function seedDB() {
  const existing = loadDB();
  if (existing) {
    applyTheme(existing.settings);
    return existing;
  }

  const db = {
    settings: {
      schoolName: "T@ZUL'S CARE",
      tagline: "Smart Education & Student Portal",
      primaryColor: "#2563eb",
      accentColor: "#14b8a6",
      logoDataUrl: ""
    },
    admin: {
      username: "admin",
      password: "Admin@12345"
    },
    students: [
      {
        id: "STU001",
        password: "student123",
        passwordUpdatedAt: new Date().toISOString(),
        name: "Ayesha Rahman",
        className: "Class 9",
        section: "A",
        roll: "01",
        guardian: "Md. Rahman",
        phone: "01700000001",
        email: "ayesha@example.com",
        address: "Dhaka, Bangladesh",
        status: "Active",
        photoDataUrl: ""
      },
      {
        id: "STU002",
        password: "student123",
        passwordUpdatedAt: new Date().toISOString(),
        name: "Tanvir Hasan",
        className: "Class 10",
        section: "B",
        roll: "07",
        guardian: "Mr. Hasan",
        phone: "01700000002",
        email: "tanvir@example.com",
        address: "Narayanganj, Bangladesh",
        status: "Active",
        photoDataUrl: ""
      },
      {
        id: "STU003",
        password: "student123",
        passwordUpdatedAt: new Date().toISOString(),
        name: "Nusrat Jahan",
        className: "Class 8",
        section: "A",
        roll: "12",
        guardian: "Mrs. Jahan",
        phone: "01700000003",
        email: "nusrat@example.com",
        address: "Gazipur, Bangladesh",
        status: "Active",
        photoDataUrl: ""
      }
    ],
    attendance: [
      { recordId: uid("ATT"), studentId: "STU001", date: today(), subject: "Mathematics", status: "Present", note: "On time" },
      { recordId: uid("ATT"), studentId: "STU001", date: today(), subject: "English", status: "Present", note: "Good participation" },
      { recordId: uid("ATT"), studentId: "STU002", date: today(), subject: "Science", status: "Absent", note: "Guardian informed" }
    ],
    weeklyExams: [
      { examId: uid("EXAM"), studentId: "STU001", date: today(), subject: "Mathematics", marks: 46, total: 50, grade: "A+", remarks: "Excellent work" },
      { examId: uid("EXAM"), studentId: "STU001", date: today(), subject: "English", marks: 42, total: 50, grade: "A", remarks: "Very good" },
      { examId: uid("EXAM"), studentId: "STU002", date: today(), subject: "Science", marks: 38, total: 50, grade: "A-", remarks: "Needs revision" }
    ],
    annualResults: [
      { resultId: uid("RES"), studentId: "STU001", year: "2026", gpa: "5.00", position: "1st", subjects: "Bangla: A+\nEnglish: A+\nMathematics: A+\nScience: A+" },
      { resultId: uid("RES"), studentId: "STU002", year: "2026", gpa: "4.70", position: "4th", subjects: "Bangla: A\nEnglish: A+\nMathematics: A\nScience: A+" }
    ],
    fees: [
      {
        feeId: uid("FEE"),
        studentId: "STU001",
        month: "January",
        year: "2026",
        amountDue: 3000,
        amountPaid: 3000,
        paymentDate: "2026-01-10",
        receiverName: "Admin Office",
        status: "Paid",
        note: "Monthly tuition fee paid"
      },
      {
        feeId: uid("FEE"),
        studentId: "STU001",
        month: "February",
        year: "2026",
        amountDue: 3000,
        amountPaid: 3000,
        paymentDate: "2026-02-09",
        receiverName: "Accounts Manager",
        status: "Paid",
        note: "Monthly tuition fee paid"
      },
      {
        feeId: uid("FEE"),
        studentId: "STU002",
        month: "January",
        year: "2026",
        amountDue: 3000,
        amountPaid: 1500,
        paymentDate: "2026-01-12",
        receiverName: "Admin Office",
        status: "Partial",
        note: "Partial payment received"
      },
      {
        feeId: uid("FEE"),
        studentId: "STU003",
        month: "January",
        year: "2026",
        amountDue: 3000,
        amountPaid: 0,
        paymentDate: "",
        receiverName: "",
        status: "Unpaid",
        note: "Still arrears"
      }
    ],
    pdfSheets: [
      {
        sheetId: uid("PDF"),
        className: "Class 6",
        subject: "Mathematics",
        title: "Number System Class Sheet",
        description: "Basic number system practice sheet",
        fileName: "Demo PDF not uploaded",
        dataUrl: "",
        updatedAt: new Date().toISOString()
      },
      {
        sheetId: uid("PDF"),
        className: "SSC",
        subject: "English",
        title: "SSC English Grammar Sheet",
        description: "Grammar practice sheet for SSC students",
        fileName: "Demo PDF not uploaded",
        dataUrl: "",
        updatedAt: new Date().toISOString()
      }
    ],
    classRoutines: [
      {
        routineId: uid("RTN"),
        className: "Class 6",
        day: "Sunday",
        startTime: "09:00",
        endTime: "09:45",
        subject: "Mathematics",
        teacher: "Teacher Name",
        room: "Room 101",
        note: "Bring class sheet"
      },
      {
        routineId: uid("RTN"),
        className: "Class 6",
        day: "Sunday",
        startTime: "09:45",
        endTime: "10:30",
        subject: "English",
        teacher: "Teacher Name",
        room: "Room 101",
        note: ""
      },
      {
        routineId: uid("RTN"),
        className: "SSC",
        day: "Monday",
        startTime: "10:00",
        endTime: "10:45",
        subject: "Physics",
        teacher: "Teacher Name",
        room: "Lab",
        note: "Practical class"
      }
    ],
    documents: [
      { docId: uid("DOC"), studentId: "STU001", name: "Admission Form", type: "PDF / Image", fileName: "Not uploaded in demo", dataUrl: "", updatedAt: new Date().toISOString() }
    ],
    teacherNotes: [
      { noteId: uid("NOTE"), title: "Weekly Exam Schedule", audience: "All Students", dueDate: today(), note: "Weekly exams will be updated every Thursday." }
    ]
  };

  saveDB(db);
  applyTheme(db.settings);
  return db;
}

function applyTheme(settings = {}) {
  document.documentElement.style.setProperty("--primary", settings.primaryColor || "#2563eb");
  document.documentElement.style.setProperty("--primary-dark", settings.primaryColor || "#1d4ed8");
  document.documentElement.style.setProperty("--accent", settings.accentColor || "#14b8a6");

  const title = $("#siteTitle");
  if (title) title.textContent = settings.schoolName || "T@ZUL'S CARE";

  const brandMark = document.querySelector(".brand-mark");
  if (brandMark) {
    if (settings.logoDataUrl) {
      brandMark.innerHTML = `<img src="${settings.logoDataUrl}" alt="${escapeHtml(settings.schoolName || "Portal")} logo">`;
      brandMark.classList.add("has-logo");
    } else {
      brandMark.textContent = "TC";
      brandMark.classList.remove("has-logo");
    }
  }

  document.title = `${settings.schoolName || "T@ZUL'S CARE"} | Student Portal`;
}

let db = seedDB();


function ensureAdminPasswordReset() {
  db = loadDB() || seedDB();

  if (!db.admin) db.admin = {};
  if (!db.settings) db.settings = {};

  if (db.settings.adminPasswordResetVersion !== "admin-reset-2026-06-03-v1") {
    db.admin.username = "admin";
    db.admin.password = "Admin@12345";
    db.settings.adminPasswordResetVersion = "admin-reset-2026-06-03-v1";
    saveDB(db);
  }
}

function ensureDBShape() {
  db = loadDB() || seedDB();

  const defaultSettings = {
    schoolName: "T@ZUL'S CARE",
    tagline: "Smart Education & Student Portal",
    primaryColor: "#2563eb",
    accentColor: "#14b8a6",
    logoDataUrl: ""
  };

  db.settings = { ...defaultSettings, ...(db.settings || {}) };
  db.admin = {
    username: db.admin?.username || "admin",
    password: db.admin?.password || "Admin@12345"
  };

  db.students = Array.isArray(db.students) ? db.students : [];
  db.attendance = Array.isArray(db.attendance) ? db.attendance : [];
  db.weeklyExams = Array.isArray(db.weeklyExams) ? db.weeklyExams : [];
  db.annualResults = Array.isArray(db.annualResults) ? db.annualResults : [];
  db.documents = Array.isArray(db.documents) ? db.documents : [];
  db.pdfSheets = Array.isArray(db.pdfSheets) ? db.pdfSheets : [];
  db.classRoutines = Array.isArray(db.classRoutines) ? db.classRoutines : [];
  db.teacherNotes = Array.isArray(db.teacherNotes) ? db.teacherNotes : [];
  db.fees = Array.isArray(db.fees) ? db.fees : [];

  db.students = db.students.map((student, index) => ({
    id: student.id || `STU${String(index + 1).padStart(3, "0")}`,
    password: student.password || "student123",
    name: student.name || "Unnamed Student",
    className: normalizeClassName(student.className || "Not Assigned"),
    section: student.section || "",
    roll: student.roll || "",
    guardian: student.guardian || "",
    phone: student.phone || "",
    email: student.email || "",
    address: student.address || "",
    status: student.status || "Active",
    photoDataUrl: student.photoDataUrl || "",
    passwordUpdatedAt: student.passwordUpdatedAt || ""
  }));

  saveDB(db);
  applyTheme(db.settings);
}


function setSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function toggleMobileMenu() {
  $("#mainNav")?.classList.toggle("open");
}

function closeMobileMenu() {
  $("#mainNav")?.classList.remove("open");
}

function scrollToSection(id) {
  closeMobileMenu();
  showHome();
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
}

function showHome() {
  closeMobileMenu();
  db = loadDB() || seedDB();
  applyTheme(db.settings);

  $("#app").innerHTML = `
    <section class="hero">
      <div>
        <span class="badge">🎓 Premium Student Management Portal</span>
        <div class="home-logo-preview">
          ${db.settings.logoDataUrl ? `<img src="${db.settings.logoDataUrl}" alt="Portal Logo">` : `<span>TC</span>`}
        </div>
        <h2><span class="gradient-text">${escapeHtml(db.settings.schoolName)}</span><br>Education Portal</h2>
        <p>
          A modern student portal where students can log in with their own user ID and password.
          Admin can manage student information, weekly exams, class attendance, annual results,
          documents, and teacher control notes from one place.
        </p>
        <div class="hero-actions">
          <button class="primary-btn" onclick="showLogin('student')">Student Login</button>
          <button class="secondary-btn" onclick="showLogin('admin')">Admin Control Panel</button>
        </div>
      </div>

      <div class="hero-card">
        <div class="portal-preview">
          <div class="preview-top">
            <div class="preview-title">
              <div class="dot"></div>
              <strong>Live Portal Preview</strong>
            </div>
            <span class="badge">Secure Login UI</span>
          </div>

          <div class="preview-grid">
            <div class="mini-card">
              <span>Total Students</span>
              <strong>${db.students.length}</strong>
              <div class="progress"><div style="width: 86%"></div></div>
            </div>
            <div class="mini-card">
              <span>Weekly Exams</span>
              <strong>${db.weeklyExams.length}</strong>
              <div class="progress"><div style="width: 72%"></div></div>
            </div>
            <div class="mini-card">
              <span>Attendance Records</span>
              <strong>${db.attendance.length}</strong>
              <div class="progress"><div style="width: 64%"></div></div>
            </div>
            <div class="mini-card">
              <span>Documents</span>
              <strong>${db.documents.length}</strong>
              <div class="progress"><div style="width: 55%"></div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="features">
      <div class="section-title">
        <div>
          <h2>Portal Features</h2>
          <p>Everything needed for a stylish educational website and student portal.</p>
        </div>
      </div>

      <div class="feature-grid">
        <div class="feature-card">
          <div class="feature-icon">👨‍🎓</div>
          <h3>Student Login</h3>
          <p>Every student has a separate user ID and password to view personal information.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🛡️</div>
          <h3>Admin Panel</h3>
          <p>Single admin login system to add, edit, delete, and manage portal data.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h3>Results System</h3>
          <p>Weekly exam marks, grade, annual GPA, position, and subject results.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">✅</div>
          <h3>Attendance</h3>
          <p>Daily class attendance can be added and shown instantly in student profiles.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📁</div>
          <h3>Document Upload</h3>
          <p>Admin can upload and re-upload student documents inside the portal.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">👨‍🏫</div>
          <h3>Teacher Control</h3>
          <p>Teacher notes, class notices, and weekly instructions can be managed.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎨</div>
          <h3>Theme Control</h3>
          <p>Change portal name and theme color from the admin settings panel.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🖨️</div>
          <h3>Printable View</h3>
          <p>Student can print results and profile information directly from the portal.</p>
        </div>
      </div>
    </section>
  `;
}

function showLogin(type = "student") {
  closeMobileMenu();
  const isAdmin = type === "admin";

  $("#app").innerHTML = `
    <section class="login-wrap secure-login-wrap">
      <div class="login-card">
        <span class="badge">${isAdmin ? "Admin Access" : "Student Access"}</span>
        <h2>${isAdmin ? "Admin Control Panel" : "Student Portal Login"}</h2>
        <p>
          ${isAdmin
            ? "Login as admin to manage students, attendance, exam results, annual results, documents, teacher notes, logo, photos, and theme settings."
            : "Students can login using their own user ID and password to view profile, attendance, results, and documents."}
        </p>

        <div class="alert error" id="loginAlert"></div>

        <form class="form-grid" autocomplete="off" onsubmit="${isAdmin ? "adminLogin(event)" : "studentLogin(event)"}">
          <label>
            ${isAdmin ? "Admin Username" : "Student User ID"}
            <input name="username" autocomplete="off" autocapitalize="none" spellcheck="false" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autocomplete="new-password" required />
          </label>
          <button class="primary-btn" type="submit">${isAdmin ? "Login as Admin" : "Login as Student"}</button>
        </form>

        <div class="login-switch-box">
          <p>${isAdmin ? "Are you a student?" : "Are you an admin?"}</p>
          <button class="secondary-btn" onclick="showLogin('${isAdmin ? "student" : "admin"}')">
            Go to ${isAdmin ? "Student" : "Admin"} Login
          </button>
        </div>
      </div>
    </section>
  `;
}

function showAlert(id, message, type = "error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.className = `alert ${type} show`;
}

function adminLogin(event) {
  event.preventDefault();
  db = loadDB() || seedDB();

  const form = new FormData(event.target);
  const username = form.get("username").trim();
  const password = form.get("password").trim();

  if (username === db.admin.username && password === db.admin.password) {
    setSession({ type: "admin", username });
    renderAdmin("dashboard");
  } else {
    showAlert("loginAlert", "Wrong admin username or password.");
  }
}

function studentLogin(event) {
  event.preventDefault();
  db = loadDB() || seedDB();

  const form = new FormData(event.target);
  const username = form.get("username").trim();
  const password = form.get("password").trim();

  const student = db.students.find(s => s.id === username && s.password === password);

  if (student) {
    setSession({ type: "student", studentId: student.id });
    renderStudentPortal(student.id);
  } else {
    showAlert("loginAlert", "Wrong student ID or password.");
  }
}

function logout() {
  clearSession();
  showHome();
}

function requireAdmin() {
  const session = getSession();
  if (!session || session.type !== "admin") {
    showLogin("admin");
    return false;
  }
  return true;
}

function requireStudent() {
  const session = getSession();
  if (!session || session.type !== "student") {
    showLogin("student");
    return false;
  }
  return session.studentId;
}

function studentOptions(selectedId = "") {
  return db.students
    .map(s => `<option value="${escapeHtml(s.id)}" ${s.id === selectedId ? "selected" : ""}>${escapeHtml(s.id)} — ${escapeHtml(s.name)}</option>`)
    .join("");
}

function getStudentName(studentId) {
  return db.students.find(s => s.id === studentId)?.name || studentId;
}

function renderAdmin(activeTab = "dashboard") {
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();
  ensureDBShape();

  const tabs = [
    ["dashboard", "Dashboard"],
    ["students", "Students"],
    ["classes", "Class Based Data"],
    ["credentials", "Student Login IDs"],
    ["attendance", "Attendance"],
    ["weekly", "Weekly Exams"],
    ["annual", "Annual Results"],
    ["fees", "Monthly Fees"],
    ["pdfs", "Class PDFs"],
    ["routines", "Class Routines"],
    ["documents", "Documents"],
    ["teacher", "Teacher Control"],
    ["settings", "Settings"]
  ];

  $("#app").innerHTML = `
    <section class="dashboard">
      <div class="dashboard-top">
        <div>
          <h2>Admin Control Panel</h2>
          <p>Manage ${escapeHtml(db.settings.schoolName)} student portal from one place.</p>
        </div>
        <button class="danger-btn" onclick="logout()">Logout</button>
      </div>

      <div class="tabs">
        ${tabs.map(([key, label]) => `<button class="${activeTab === key ? "active" : ""}" onclick="renderAdmin('${key}')">${label}</button>`).join("")}
      </div>

      <div id="adminContent"></div>
    </section>
  `;

  if (activeTab === "dashboard") renderAdminDashboard();
  if (activeTab === "students") renderStudentsPanel();
  if (activeTab === "classes") renderClassBasedPanel();
  if (activeTab === "credentials") renderCredentialsPanel();
  if (activeTab === "attendance") renderAttendancePanel();
  if (activeTab === "weekly") renderWeeklyPanel();
  if (activeTab === "annual") renderAnnualPanel();
  if (activeTab === "fees") renderFeesPanel();
  if (activeTab === "pdfs") renderPdfSheetsPanel();
  if (activeTab === "routines") renderClassRoutinePanel();
  if (activeTab === "documents") renderDocumentsPanel();
  if (activeTab === "teacher") renderTeacherPanel();
  if (activeTab === "settings") renderSettingsPanel();
}

function renderAdminDashboard() {
  ensureDBShape();
  const presentToday = db.attendance.filter(a => a.date === today() && a.status === "Present").length;
  $("#adminContent").innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><span>Total Students</span><strong>${db.students.length}</strong></div>
      <div class="stat-card"><span>Weekly Exam Records</span><strong>${db.weeklyExams.length}</strong></div>
      <div class="stat-card"><span>Attendance Records</span><strong>${db.attendance.length}</strong></div>
      <div class="stat-card"><span>Documents</span><strong>${db.documents.length}</strong></div>
      <div class="stat-card"><span>Fee Records</span><strong>${db.fees?.length || 0}</strong></div>
      <div class="stat-card"><span>PDF Sheets</span><strong>${db.pdfSheets?.length || 0}</strong></div>
      <div class="stat-card"><span>Class Routines</span><strong>${db.classRoutines?.length || 0}</strong></div>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Class Category Overview</h3>
          <p>Quick view from Class 6 to SSC.</p>
        </div>
        <button class="secondary-btn" onclick="renderAdmin('classes')">Open Class Based Data</button>
      </div>
      <div class="class-overview-grid">
        ${CLASS_CATEGORIES.map(className => {
          const count = getStudentsByClass(className).length;
          return `
            <button class="class-overview-card" onclick="renderAdmin('classes'); setTimeout(() => renderClassBasedPanel('${escapeHtml(className)}'), 20)">
              <span>${escapeHtml(className)}</span>
              <strong>${count}</strong>
              <small>Students • ${getClassPdfCount(className)} PDFs • ${getClassRoutineCount(className)} Routine</small>
            </button>
          `;
        }).join("")}
      </div>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Today Overview</h3>
          <p>Present records today: ${presentToday}. Use the tabs above to update information.</p>
        </div>
        <button class="primary-btn" onclick="renderAdmin('students')">Add Student</button>
      </div>
      <div class="table-card">
        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Class</th><th>Section</th><th>Roll</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${db.students.map(s => `
                <tr>
                  <td>${escapeHtml(s.id)}</td>
                  <td>${escapeHtml(s.name)}</td>
                  <td>${escapeHtml(s.className)}</td>
                  <td>${escapeHtml(s.section)}</td>
                  <td>${escapeHtml(s.roll)}</td>
                  <td>${escapeHtml(s.status)}</td>
                </tr>
              `).join("") || `<tr><td colspan="6" class="empty">No students yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderStudentsPanel(editId = "") {
  ensureDBShape();
  const editing = db.students.find(s => s.id === editId);

  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${editing ? "Edit Student" : "Add New Student"}</h3>
          <p>Student ID and password will be used for student login.</p>
        </div>
        <button class="secondary-btn" type="button" onclick="renderAdmin('classes')">View Class Based Data</button>
      </div>

      <div class="alert success" id="studentAlert"></div>

      <form class="form-grid two" onsubmit="saveStudent(event, '${escapeHtml(editId)}')">
        <label>Student ID
          <input name="id" value="${escapeHtml(editing?.id || "")}" placeholder="STU004" ${editing ? "readonly" : ""} required />
        </label>
        <label>Password
          <input
            name="password"
            type="password"
            value=""
            autocomplete="new-password"
            placeholder="${editing ? "Leave blank to keep old password" : "Create student password"}"
            ${editing ? "" : "required"}
          />
        </label>
        <label>Full Name
          <input name="name" value="${escapeHtml(editing?.name || "")}" placeholder="Student full name" required />
        </label>
        <label>Class / Category
          <select name="className" required>
            ${classOptions(editing?.className || "Class 6")}
          </select>
        </label>
        <label>Section
          <input name="section" value="${escapeHtml(editing?.section || "")}" placeholder="A" required />
        </label>
        <label>Roll
          <input name="roll" value="${escapeHtml(editing?.roll || "")}" placeholder="01" required />
        </label>
        <label>Guardian Name
          <input name="guardian" value="${escapeHtml(editing?.guardian || "")}" placeholder="Guardian name" />
        </label>
        <label>Phone
          <input name="phone" value="${escapeHtml(editing?.phone || "")}" placeholder="01XXXXXXXXX" />
        </label>
        <label>Email
          <input name="email" value="${escapeHtml(editing?.email || "")}" placeholder="student@example.com" />
        </label>
        <label>Status
          <select name="status">
            <option ${editing?.status === "Active" ? "selected" : ""}>Active</option>
            <option ${editing?.status === "Inactive" ? "selected" : ""}>Inactive</option>
          </select>
        </label>
        <div class="upload-control" style="grid-column: 1 / -1;">
          <span>Student Profile Picture</span>
          <input class="hidden-file-input" id="studentPhotoFileInput" type="file" name="photoFile" accept=".png,.jpg,.jpeg,.webp" onchange="openImageEditor(this.files[0], 'studentEditedPhoto', { outputSize: 512, cropShape: 'circle' })" />
          <input type="hidden" id="studentEditedPhoto" name="editedPhotoDataUrl" data-preview="studentPhotoPreview" />
          <label class="upload-button" for="studentPhotoFileInput">Upload & Edit Photo</label>
        </div>
        <div class="admin-photo-preview" style="grid-column: 1 / -1;">
          <div id="studentPhotoPreview">
            ${editing?.photoDataUrl ? `<img src="${editing.photoDataUrl}" alt="${escapeHtml(editing.name)} photo">` : `<div class="mini-avatar">${escapeHtml(getInitials(editing?.name || "Student"))}</div>`}
          </div>
          <div class="clean-preview-actions">
            <strong>Admin Photo Editor</strong>
            ${editing?.photoDataUrl ? `<button class="small-btn" type="button" onclick="removeStudentPhoto('${escapeHtml(editing.id)}')">Remove Photo</button>` : ""}
          </div>
        </div>
        <label style="grid-column: 1 / -1;">Address
          <textarea name="address" placeholder="Student address">${escapeHtml(editing?.address || "")}</textarea>
        </label>
        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">${editing ? "Update Student" : "Add Student"}</button>
          ${editing ? `<button class="secondary-btn" type="button" onclick="renderStudentsPanel()">Cancel Edit</button>` : ""}
        </div>
      </form>
    </div>

    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Photo</th><th>ID</th><th>Name</th><th>Class</th><th>Roll</th><th>Guardian</th><th>Phone</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${db.students.map(s => `
              <tr>
                <td>
                  <div class="mini-avatar">
                    ${s.photoDataUrl ? `<img src="${s.photoDataUrl}" alt="${escapeHtml(s.name)}">` : escapeHtml(getInitials(s.name))}
                  </div>
                </td>
                <td>${escapeHtml(s.id)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.className)}-${escapeHtml(s.section)}</td>
                <td>${escapeHtml(s.roll)}</td>
                <td>${escapeHtml(s.guardian)}</td>
                <td>${escapeHtml(s.phone)}</td>
                <td>
                  <div class="row-actions">
                    <button class="small-btn" onclick="renderStudentsPanel('${escapeHtml(s.id)}')">Edit</button>
                    <button class="small-btn" onclick="renderCredentialsPanel('${escapeHtml(s.id)}')">Set Password</button>
                    <button class="small-btn" onclick="openStudentFromAdmin('${escapeHtml(s.id)}')">View</button>
                    <button class="small-btn" onclick="deleteStudent('${escapeHtml(s.id)}')">Delete</button>
                  </div>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="8" class="empty">No students found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function saveStudent(event, editId = "") {
  event.preventDefault();
  const formElement = event.target;
  const form = new FormData(formElement);
  const student = Object.fromEntries(form.entries());

  const editedPhotoDataUrl = student.editedPhotoDataUrl || "";
  delete student.photoFile;
  delete student.editedPhotoDataUrl;

  student.id = student.id.trim();
  student.password = (student.password || "").trim();

  if (!editId && !student.password) {
    showAlert("studentAlert", "Please create a password for the new student.", "error");
    return;
  }

  if (!editId && db.students.some(s => s.id === student.id)) {
    showAlert("studentAlert", "This Student ID already exists.", "error");
    return;
  }

  if (editId) {
    db.students = db.students.map(s => {
      if (s.id !== editId) return s;
      const passwordChanged = student.password && student.password !== s.password;
      return {
        ...s,
        ...student,
        password: student.password ? student.password : s.password,
        photoDataUrl: editedPhotoDataUrl || s.photoDataUrl || "",
        passwordUpdatedAt: passwordChanged ? new Date().toISOString() : s.passwordUpdatedAt
      };
    });
  } else {
    db.students.push({
      ...student,
      photoDataUrl: editedPhotoDataUrl || "",
      passwordUpdatedAt: student.password ? new Date().toISOString() : ""
    });
  }

  saveDB(db);
  renderStudentsPanel();
}

function removeStudentPhoto(studentId) {
  if (!confirm("Remove this student's profile picture?")) return;
  db.students = db.students.map(s => s.id === studentId ? { ...s, photoDataUrl: "" } : s);
  saveDB(db);
  renderStudentsPanel(studentId);
}

function deleteStudent(studentId) {
  if (!confirm("Delete this student and all related records?")) return;

  db.students = db.students.filter(s => s.id !== studentId);
  db.attendance = db.attendance.filter(x => x.studentId !== studentId);
  db.weeklyExams = db.weeklyExams.filter(x => x.studentId !== studentId);
  db.annualResults = db.annualResults.filter(x => x.studentId !== studentId);
  db.documents = db.documents.filter(x => x.studentId !== studentId);

  saveDB(db);
  renderStudentsPanel();
}

function openStudentFromAdmin(studentId) {
  setSession({ type: "student", studentId, adminPreview: true });
  renderStudentPortal(studentId);
}


function generateStudentPassword(length = 10) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "@#$";
  const all = upper + lower + numbers + symbols;

  let password = "";
  password += upper[Math.floor(Math.random() * upper.length)];
  password += lower[Math.floor(Math.random() * lower.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  while (password.length < length) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  return password.split("").sort(() => Math.random() - 0.5).join("");
}

function fillGeneratedPassword(inputId = "credentialPassword") {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.value = generateStudentPassword(10);
  input.type = "text";
  setTimeout(() => {
    if (input) input.type = "password";
  }, 5000);
}

function togglePasswordVisibility(inputId, button) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === "password" ? "text" : "password";
  if (button) button.textContent = input.type === "password" ? "Show" : "Hide";
}


function renderClassBasedPanel(selectedClass = "Class 6") {
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();
  ensureDBShape();

  const activeClass = normalizeClassName(selectedClass);
  const summary = getClassDataSummary(activeClass);

  const classButtons = CLASS_CATEGORIES.map(className => `
    <button class="${className === activeClass ? "active" : ""}" onclick="renderClassBasedPanel('${escapeHtml(className)}')">
      ${escapeHtml(className)}
    </button>
  `).join("");

  $("#adminContent").innerHTML = `
    <div class="panel-card class-filter-card">
      <div class="panel-title">
        <div>
          <h3>Class Based Student Data</h3>
          <p>From Class 6 to SSC, each class has separate student information and records.</p>
        </div>
        <button class="primary-btn" onclick="renderStudentsPanel()">Add New Student</button>
      </div>

      <div class="class-tabs">
        ${classButtons}
      </div>
    </div>

    <div class="stats-grid class-stats-grid">
      <div class="stat-card"><span>${escapeHtml(activeClass)} Students</span><strong>${summary.students.length}</strong></div>
      <div class="stat-card"><span>Attendance Records</span><strong>${summary.attendance.length}</strong></div>
      <div class="stat-card"><span>Weekly Exams</span><strong>${summary.weeklyExams.length}</strong></div>
      <div class="stat-card"><span>Annual Results</span><strong>${summary.annualResults.length}</strong></div>
      <div class="stat-card"><span>Total Paid</span><strong>৳${summary.totalPaid.toLocaleString()}</strong></div>
      <div class="stat-card"><span>Total Arrears</span><strong>৳${summary.totalBalance.toLocaleString()}</strong></div>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Student List</h3>
          <p>All students under ${escapeHtml(activeClass)} are shown here.</p>
        </div>
      </div>

      <div class="table-card">
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Student ID</th>
                <th>Name</th>
                <th>Section</th>
                <th>Roll</th>
                <th>Guardian</th>
                <th>Phone</th>
                <th>Fee Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${summary.students.map(student => {
                const feeSummary = getStudentFeeSummary(student.id, getCurrentYearText());
                return `
                  <tr>
                    <td>
                      <div class="mini-avatar">
                        ${student.photoDataUrl ? `<img src="${student.photoDataUrl}" alt="${escapeHtml(student.name)}">` : escapeHtml(getInitials(student.name))}
                      </div>
                    </td>
                    <td>${escapeHtml(student.id)}</td>
                    <td>${escapeHtml(student.name)}</td>
                    <td>${escapeHtml(student.section || "N/A")}</td>
                    <td>${escapeHtml(student.roll || "N/A")}</td>
                    <td>${escapeHtml(student.guardian || "N/A")}</td>
                    <td>${escapeHtml(student.phone || "N/A")}</td>
                    <td>${feeStatusBadge(feeSummary.status)}<br><small>Due: ৳${feeSummary.totalBalance.toLocaleString()}</small></td>
                    <td>
                      <div class="row-actions">
                        <button class="small-btn" onclick="renderStudentsPanel('${escapeHtml(student.id)}')">Edit</button>
                        <button class="small-btn" onclick="renderCredentialsPanel('${escapeHtml(student.id)}')">Password</button>
                        <button class="small-btn" onclick="openStudentFromAdmin('${escapeHtml(student.id)}')">View</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("") || `<tr><td colspan="9" class="empty">No students found in ${escapeHtml(activeClass)}.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Fee Records</h3>
          <p>Monthly paid, unpaid, partial and arrears records for this class.</p>
        </div>
        <button class="secondary-btn" onclick="renderFeesPanel()">Manage Fees</button>
      </div>
      ${renderFeesTable(summary.fees, true)}
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Class PDF Sheets</h3>
          <p>PDF sheets uploaded for this class.</p>
        </div>
        <button class="secondary-btn" onclick="renderPdfSheetsPanel()">Manage PDFs</button>
      </div>
      ${renderPdfSheetsTable(summary.pdfSheets, true)}
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Class Routine</h3>
          <p>Routine set for this class.</p>
        </div>
        <button class="secondary-btn" onclick="renderClassRoutinePanel()">Manage Routine</button>
      </div>
      ${renderClassRoutineTable(summary.classRoutines, true)}
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Weekly Exam Records</h3>
          <p>Weekly exam results for students in this class.</p>
        </div>
        <button class="secondary-btn" onclick="renderWeeklyPanel()">Manage Exams</button>
      </div>
      ${renderWeeklyTable(summary.weeklyExams, true)}
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${escapeHtml(activeClass)} Attendance Records</h3>
          <p>Class attendance records for this category.</p>
        </div>
        <button class="secondary-btn" onclick="renderAttendancePanel()">Manage Attendance</button>
      </div>
      ${renderAttendanceTable(summary.attendance, true)}
    </div>
  `;
}

function renderCredentialsPanel(selectedId = "") {
  ensureDBShape();
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();

  const selectedStudent = db.students.find(s => s.id === selectedId) || db.students[0] || null;
  const studentId = selectedStudent?.id || "";

  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Student Login ID & Password Management</h3>
          <p>Admin can create, update, or reset a password for each student using their own student ID.</p>
        </div>
      </div>

      <div class="alert success" id="credentialAlert"></div>

      <form class="form-grid two" autocomplete="off" onsubmit="saveStudentCredential(event)">
        <label>Select Student
          <select name="studentId" id="credentialStudentId" required onchange="renderCredentialsPanel(this.value)">
            ${studentOptions(studentId)}
          </select>
        </label>

        <label>Student Login ID
          <input value="${escapeHtml(studentId)}" readonly />
        </label>

        <label>New Password
          <input id="credentialPassword" name="password" type="password" autocomplete="new-password" required />
        </label>

        <div class="credential-actions">
          <button class="small-btn" type="button" onclick="togglePasswordVisibility('credentialPassword', this)">Show</button>
          <button class="small-btn" type="button" onclick="fillGeneratedPassword('credentialPassword')">Generate Password</button>
        </div>

        <label style="grid-column: 1 / -1;">Password Note
          <textarea name="note" placeholder="Optional note for admin only. Example: password given to guardian on 03 June."></textarea>
        </label>

        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">Save / Reset Student Password</button>
          <button class="secondary-btn" type="button" onclick="renderStudentsPanel()">Back to Students</button>
        </div>
      </form>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Create New Student Login Account</h3>
          <p>Use this when you want to give a new student their own ID and password first.</p>
        </div>
      </div>

      <form class="form-grid two" autocomplete="off" onsubmit="createStudentLoginAccount(event)">
        <label>New Student ID
          <input name="id" placeholder="Example: STU004" autocomplete="off" required />
        </label>
        <label>Student Name
          <input name="name" placeholder="Student full name" autocomplete="off" required />
        </label>
        <label>Password
          <input id="newAccountPassword" name="password" type="password" autocomplete="new-password" required />
        </label>
        <div class="credential-actions">
          <button class="small-btn" type="button" onclick="togglePasswordVisibility('newAccountPassword', this)">Show</button>
          <button class="small-btn" type="button" onclick="fillGeneratedPassword('newAccountPassword')">Generate Password</button>
        </div>
        <label>Class / Category
          <select name="className">
            ${classOptions("Class 6")}
          </select>
        </label>
        <label>Roll
          <input name="roll" placeholder="01" />
        </label>
        <button class="success-btn" type="submit">Create Student Login</button>
      </form>
    </div>

    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Student ID</th><th>Name</th><th>Class</th><th>Roll</th><th>Password Status</th><th>Last Password Update</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${db.students.map(s => `
              <tr>
                <td>${escapeHtml(s.id)}</td>
                <td>${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.className || "N/A")}</td>
                <td>${escapeHtml(s.roll || "N/A")}</td>
                <td>${s.password ? "Password Set" : "No Password"}</td>
                <td>${s.passwordUpdatedAt ? formatDate(s.passwordUpdatedAt) : "N/A"}</td>
                <td>
                  <div class="row-actions">
                    <button class="small-btn" onclick="renderCredentialsPanel('${escapeHtml(s.id)}')">Reset Password</button>
                    <button class="small-btn" onclick="renderStudentsPanel('${escapeHtml(s.id)}')">Edit Info</button>
                  </div>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="7" class="empty">No student accounts found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function saveStudentCredential(event) {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.target).entries());
  const studentId = form.studentId;
  const newPassword = (form.password || "").trim();

  if (!newPassword) {
    showAlert("credentialAlert", "Please enter a new password.", "error");
    return;
  }

  db.students = db.students.map(s => {
    if (s.id !== studentId) return s;
    return {
      ...s,
      password: newPassword,
      passwordUpdatedAt: new Date().toISOString(),
      passwordNote: form.note || ""
    };
  });

  saveDB(db);
  renderCredentialsPanel(studentId);
  setTimeout(() => showAlert("credentialAlert", "Student password has been updated successfully.", "success"), 50);
}

function createStudentLoginAccount(event) {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.target).entries());
  const id = (form.id || "").trim();

  if (!id) {
    showAlert("credentialAlert", "Student ID is required.", "error");
    return;
  }

  if (db.students.some(s => s.id === id)) {
    showAlert("credentialAlert", "This Student ID already exists. Please use another ID.", "error");
    return;
  }

  db.students.push({
    id,
    password: (form.password || "").trim(),
    name: form.name || "New Student",
    className: form.className || "Not Assigned",
    section: "",
    roll: form.roll || "",
    guardian: "",
    phone: "",
    email: "",
    address: "",
    status: "Active",
    photoDataUrl: "",
    passwordUpdatedAt: new Date().toISOString(),
    passwordNote: "Created from Student Login IDs panel"
  });

  saveDB(db);
  renderCredentialsPanel(id);
  setTimeout(() => showAlert("credentialAlert", "New student login account has been created.", "success"), 50);
}

function renderAttendancePanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Add Attendance</h3>
          <p>Update student class attendance records.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveAttendance(event)">
        <label>Student
          <select name="studentId" required>${studentOptions()}</select>
        </label>
        <label>Date
          <input type="date" name="date" value="${today()}" required />
        </label>
        <label>Subject / Class
          <input name="subject" placeholder="Mathematics" required />
        </label>
        <label>Status
          <select name="status">
            <option>Present</option>
            <option>Absent</option>
            <option>Late</option>
            <option>Leave</option>
          </select>
        </label>
        <label style="grid-column: 1 / -1;">Note
          <textarea name="note" placeholder="Optional note"></textarea>
        </label>
        <button class="primary-btn" type="submit">Save Attendance</button>
      </form>
    </div>

    ${renderAttendanceTable(db.attendance, true)}
  `;
}

function saveAttendance(event) {
  event.preventDefault();
  const record = Object.fromEntries(new FormData(event.target).entries());
  db.attendance.unshift({ recordId: uid("ATT"), ...record });
  saveDB(db);
  renderAttendancePanel();
}

function deleteAttendance(recordId) {
  db.attendance = db.attendance.filter(x => x.recordId !== recordId);
  saveDB(db);
  renderAttendancePanel();
}

function renderAttendanceTable(records, admin = false) {
  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Date</th>${admin ? "<th>Student</th>" : ""}<th>Subject</th><th>Status</th><th>Note</th>${admin ? "<th>Action</th>" : ""}</tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td>${formatDate(r.date)}</td>
                ${admin ? `<td>${escapeHtml(getStudentName(r.studentId))}</td>` : ""}
                <td>${escapeHtml(r.subject)}</td>
                <td>${escapeHtml(r.status)}</td>
                <td>${escapeHtml(r.note || "")}</td>
                ${admin ? `<td><button class="small-btn" onclick="deleteAttendance('${escapeHtml(r.recordId)}')">Delete</button></td>` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 6 : 4}" class="empty">No attendance records found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderWeeklyPanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Add Weekly Exam Result</h3>
          <p>Update weekly exam marks, grade, and remarks.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveWeeklyExam(event)">
        <label>Student
          <select name="studentId" required>${studentOptions()}</select>
        </label>
        <label>Date
          <input type="date" name="date" value="${today()}" required />
        </label>
        <label>Subject
          <input name="subject" placeholder="English" required />
        </label>
        <label>Marks
          <input type="number" name="marks" placeholder="45" required />
        </label>
        <label>Total Marks
          <input type="number" name="total" placeholder="50" required />
        </label>
        <label>Grade
          <input name="grade" placeholder="A+" required />
        </label>
        <label style="grid-column: 1 / -1;">Remarks
          <textarea name="remarks" placeholder="Good / Excellent / Need improvement"></textarea>
        </label>
        <button class="primary-btn" type="submit">Save Weekly Result</button>
      </form>
    </div>

    ${renderWeeklyTable(db.weeklyExams, true)}
  `;
}

function saveWeeklyExam(event) {
  event.preventDefault();
  const record = Object.fromEntries(new FormData(event.target).entries());
  db.weeklyExams.unshift({ examId: uid("EXAM"), ...record });
  saveDB(db);
  renderWeeklyPanel();
}

function deleteWeeklyExam(examId) {
  db.weeklyExams = db.weeklyExams.filter(x => x.examId !== examId);
  saveDB(db);
  renderWeeklyPanel();
}

function renderWeeklyTable(records, admin = false) {
  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Date</th>${admin ? "<th>Student</th>" : ""}<th>Subject</th><th>Marks</th><th>Grade</th><th>Remarks</th>${admin ? "<th>Action</th>" : ""}</tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td>${formatDate(r.date)}</td>
                ${admin ? `<td>${escapeHtml(getStudentName(r.studentId))}</td>` : ""}
                <td>${escapeHtml(r.subject)}</td>
                <td>${escapeHtml(r.marks)} / ${escapeHtml(r.total)}</td>
                <td>${escapeHtml(r.grade)}</td>
                <td>${escapeHtml(r.remarks || "")}</td>
                ${admin ? `<td><button class="small-btn" onclick="deleteWeeklyExam('${escapeHtml(r.examId)}')">Delete</button></td>` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 7 : 5}" class="empty">No weekly exam records found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAnnualPanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Add Annual Result</h3>
          <p>Save annual GPA, merit position, and subject-wise details.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveAnnualResult(event)">
        <label>Student
          <select name="studentId" required>${studentOptions()}</select>
        </label>
        <label>Year
          <input name="year" placeholder="2026" required />
        </label>
        <label>GPA
          <input name="gpa" placeholder="5.00" required />
        </label>
        <label>Position
          <input name="position" placeholder="1st / 2nd / 3rd" />
        </label>
        <label style="grid-column: 1 / -1;">Subject Details
          <textarea name="subjects" placeholder="Bangla: A+\nEnglish: A+\nMathematics: A+\nScience: A+" required></textarea>
        </label>
        <button class="primary-btn" type="submit">Save Annual Result</button>
      </form>
    </div>

    ${renderAnnualTable(db.annualResults, true)}
  `;
}

function saveAnnualResult(event) {
  event.preventDefault();
  const record = Object.fromEntries(new FormData(event.target).entries());
  db.annualResults.unshift({ resultId: uid("RES"), ...record });
  saveDB(db);
  renderAnnualPanel();
}

function deleteAnnualResult(resultId) {
  db.annualResults = db.annualResults.filter(x => x.resultId !== resultId);
  saveDB(db);
  renderAnnualPanel();
}

function renderAnnualTable(records, admin = false) {
  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Year</th>${admin ? "<th>Student</th>" : ""}<th>GPA</th><th>Position</th><th>Subject Details</th>${admin ? "<th>Action</th>" : ""}</tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td>${escapeHtml(r.year)}</td>
                ${admin ? `<td>${escapeHtml(getStudentName(r.studentId))}</td>` : ""}
                <td>${escapeHtml(r.gpa)}</td>
                <td>${escapeHtml(r.position || "")}</td>
                <td>${escapeHtml(r.subjects || "").replaceAll("\n", "<br>")}</td>
                ${admin ? `<td><button class="small-btn" onclick="deleteAnnualResult('${escapeHtml(r.resultId)}')">Delete</button></td>` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 6 : 4}" class="empty">No annual result records found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}


const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function getCurrentYearText() {
  return String(new Date().getFullYear());
}

function monthOptions(selected = "") {
  return MONTHS.map(m => `<option value="${m}" ${m === selected ? "selected" : ""}>${m}</option>`).join("");
}

function getFeeBalance(record) {
  const due = Number(record.amountDue || 0);
  const paid = Number(record.amountPaid || 0);
  return Math.max(due - paid, 0);
}

function getFeeComputedStatus(record) {
  const due = Number(record.amountDue || 0);
  const paid = Number(record.amountPaid || 0);

  if (record.status === "Waived") return "Waived";
  if (paid >= due && due > 0) return "Paid";
  if (paid > 0 && paid < due) return "Partial";
  return "Unpaid";
}

function getStudentFeeRecords(studentId, year = "") {
  const records = (db.fees || []).filter(f => f.studentId === studentId && (!year || String(f.year) === String(year)));
  return records.sort((a, b) => {
    const yearDiff = Number(b.year || 0) - Number(a.year || 0);
    if (yearDiff) return yearDiff;
    return MONTHS.indexOf(a.month) - MONTHS.indexOf(b.month);
  });
}

function getStudentFeeSummary(studentId, year = getCurrentYearText()) {
  const records = getStudentFeeRecords(studentId, year);
  const totalDue = records.reduce((sum, r) => sum + Number(r.amountDue || 0), 0);
  const totalPaid = records.reduce((sum, r) => sum + Number(r.amountPaid || 0), 0);
  const totalBalance = records.reduce((sum, r) => sum + getFeeBalance(r), 0);
  const hasUnpaid = records.some(r => getFeeComputedStatus(r) === "Unpaid" || getFeeComputedStatus(r) === "Partial");

  let status = "Inactive";
  if (records.length && totalBalance === 0) status = "Active";
  if (records.length && totalBalance > 0) status = "Arrears";

  return { records, totalDue, totalPaid, totalBalance, status, hasUnpaid };
}

function feeStatusBadge(status) {
  const cleanStatus = escapeHtml(status);
  const className = String(status).toLowerCase();
  return `<span class="fee-badge ${className}">${cleanStatus}</span>`;
}

function renderFeesPanel(editFeeId = "") {
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();
  ensureDBShape();

  const editing = (db.fees || []).find(f => f.feeId === editFeeId);
  const selectedStudentId = editing?.studentId || db.students[0]?.id || "";
  const selectedYear = editing?.year || getCurrentYearText();

  const totalPaidAll = (db.fees || []).reduce((sum, f) => sum + Number(f.amountPaid || 0), 0);
  const totalDueAll = (db.fees || []).reduce((sum, f) => sum + Number(f.amountDue || 0), 0);
  const totalBalanceAll = (db.fees || []).reduce((sum, f) => sum + getFeeBalance(f), 0);
  const paidRecords = (db.fees || []).filter(f => getFeeComputedStatus(f) === "Paid").length;
  const unpaidRecords = (db.fees || []).filter(f => getFeeComputedStatus(f) === "Unpaid" || getFeeComputedStatus(f) === "Partial").length;

  $("#adminContent").innerHTML = `
    <div class="stats-grid fee-stats-grid">
      <div class="stat-card"><span>Total Due</span><strong>৳${totalDueAll.toLocaleString()}</strong></div>
      <div class="stat-card"><span>Total Paid</span><strong>৳${totalPaidAll.toLocaleString()}</strong></div>
      <div class="stat-card"><span>Total Arrears</span><strong>৳${totalBalanceAll.toLocaleString()}</strong></div>
      <div class="stat-card"><span>Unpaid / Partial</span><strong>${unpaidRecords}</strong></div>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${editing ? "Edit Monthly Fee Record" : "Add Monthly Fee Record"}</h3>
          <p>Only admin can update salary/fee details. Students can only view their own payment history.</p>
        </div>
      </div>

      <div class="alert success" id="feeAlert"></div>

      <form class="form-grid two" autocomplete="off" onsubmit="saveFeeRecord(event, '${escapeHtml(editFeeId)}')">
        <label>Student
          <select name="studentId" required>
            ${studentOptions(selectedStudentId)}
          </select>
        </label>

        <label>Month
          <select name="month" required>
            ${monthOptions(editing?.month || "")}
          </select>
        </label>

        <label>Year
          <input name="year" value="${escapeHtml(selectedYear)}" placeholder="2026" required />
        </label>

        <label>Monthly Fee / Amount Due
          <input type="number" name="amountDue" value="${escapeHtml(editing?.amountDue ?? "")}" placeholder="3000" min="0" required />
        </label>

        <label>Amount Paid
          <input type="number" name="amountPaid" value="${escapeHtml(editing?.amountPaid ?? "")}" placeholder="3000" min="0" required />
        </label>

        <label>Payment Date
          <input type="date" name="paymentDate" value="${escapeHtml(editing?.paymentDate || "")}" />
        </label>

        <label>Received By
          <input name="receiverName" value="${escapeHtml(editing?.receiverName || "")}" placeholder="Accounts Manager / Teacher name" />
        </label>

        <label>Status
          <select name="status">
            <option ${editing?.status === "Auto" ? "selected" : ""}>Auto</option>
            <option ${editing?.status === "Paid" ? "selected" : ""}>Paid</option>
            <option ${editing?.status === "Partial" ? "selected" : ""}>Partial</option>
            <option ${editing?.status === "Unpaid" ? "selected" : ""}>Unpaid</option>
            <option ${editing?.status === "Waived" ? "selected" : ""}>Waived</option>
          </select>
        </label>

        <label style="grid-column: 1 / -1;">Admin Note
          <textarea name="note" placeholder="Optional note">${escapeHtml(editing?.note || "")}</textarea>
        </label>

        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">${editing ? "Update Fee Record" : "Save Fee Record"}</button>
          ${editing ? `<button class="secondary-btn" type="button" onclick="renderFeesPanel()">Cancel Edit</button>` : ""}
        </div>
      </form>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Monthly Paid / Unpaid List</h3>
          <p>Shows who paid, who did not pay, and all outstanding balances.</p>
        </div>
      </div>
      ${renderFeesTable(db.fees || [], true)}
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Student Yearly Fee Summary</h3>
          <p>Total paid and arrears for each student in ${escapeHtml(getCurrentYearText())}.</p>
        </div>
      </div>
      ${renderFeeSummaryTable(getCurrentYearText())}
    </div>
  `;
}

function saveFeeRecord(event, editFeeId = "") {
  event.preventDefault();
  db = loadDB() || seedDB();
  ensureDBShape();

  const form = Object.fromEntries(new FormData(event.target).entries());

  const amountDue = Number(form.amountDue || 0);
  const amountPaid = Number(form.amountPaid || 0);

  let record = {
    feeId: editFeeId || uid("FEE"),
    studentId: form.studentId,
    month: form.month,
    year: form.year,
    amountDue,
    amountPaid,
    paymentDate: form.paymentDate || "",
    receiverName: form.receiverName || "",
    status: form.status === "Auto" ? "" : form.status,
    note: form.note || ""
  };

  if (!record.status) {
    record.status = getFeeComputedStatus(record);
  }

  if (editFeeId) {
    db.fees = (db.fees || []).map(f => f.feeId === editFeeId ? record : f);
  } else {
    const duplicate = (db.fees || []).find(f => f.studentId === record.studentId && f.month === record.month && String(f.year) === String(record.year));
    if (duplicate && !confirm("This student already has a fee record for this month. Add another record anyway?")) {
      return;
    }
    db.fees.unshift(record);
  }

  saveDB(db);
  renderFeesPanel();
}

function deleteFeeRecord(feeId) {
  if (!confirm("Delete this fee record?")) return;
  db.fees = (db.fees || []).filter(f => f.feeId !== feeId);
  saveDB(db);
  renderFeesPanel();
}

function renderFeesTable(records, admin = false) {
  const sorted = [...records].sort((a, b) => {
    const y = Number(b.year || 0) - Number(a.year || 0);
    if (y) return y;
    return MONTHS.indexOf(a.month) - MONTHS.indexOf(b.month);
  });

  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              ${admin ? "<th>Student</th>" : ""}
              <th>Month</th>
              <th>Year</th>
              <th>Due</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Payment Date</th>
              <th>Received By</th>
              ${admin ? "<th>Action</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${sorted.map(f => {
              const status = getFeeComputedStatus(f);
              return `
                <tr>
                  ${admin ? `<td>${escapeHtml(getStudentName(f.studentId))}<br><small>${escapeHtml(f.studentId)}</small></td>` : ""}
                  <td>${escapeHtml(f.month)}</td>
                  <td>${escapeHtml(f.year)}</td>
                  <td>৳${Number(f.amountDue || 0).toLocaleString()}</td>
                  <td>৳${Number(f.amountPaid || 0).toLocaleString()}</td>
                  <td>৳${getFeeBalance(f).toLocaleString()}</td>
                  <td>${feeStatusBadge(status)}</td>
                  <td>${f.paymentDate ? formatDate(f.paymentDate) : "N/A"}</td>
                  <td>${escapeHtml(f.receiverName || "N/A")}</td>
                  ${admin ? `
                    <td>
                      <div class="row-actions">
                        <button class="small-btn" onclick="renderFeesPanel('${escapeHtml(f.feeId)}')">Edit</button>
                        <button class="small-btn" onclick="deleteFeeRecord('${escapeHtml(f.feeId)}')">Delete</button>
                      </div>
                    </td>
                  ` : ""}
                </tr>
              `;
            }).join("") || `<tr><td colspan="${admin ? 10 : 8}" class="empty">No fee records found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderFeeSummaryTable(year = getCurrentYearText()) {
  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Total Due</th>
              <th>Total Paid</th>
              <th>Outstanding Balance</th>
              <th>Profile Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${db.students.map(s => {
              const summary = getStudentFeeSummary(s.id, year);
              return `
                <tr>
                  <td>${escapeHtml(s.id)}</td>
                  <td>${escapeHtml(s.name)}</td>
                  <td>৳${summary.totalDue.toLocaleString()}</td>
                  <td>৳${summary.totalPaid.toLocaleString()}</td>
                  <td>৳${summary.totalBalance.toLocaleString()}</td>
                  <td>${feeStatusBadge(summary.status)}</td>
                  <td><button class="small-btn" onclick="renderFeesPanel()">Add / Edit Fee</button></td>
                </tr>
              `;
            }).join("") || `<tr><td colspan="7" class="empty">No students found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}


function renderPdfSheetsPanel(editSheetId = "") {
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();
  ensureDBShape();

  const editing = (db.pdfSheets || []).find(sheet => sheet.sheetId === editSheetId);

  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${editing ? "Edit Class Sheet PDF" : "Upload Class Sheet PDF"}</h3>
          <p>Admin can upload, edit, replace, and delete class-based PDF sheets anytime.</p>
        </div>
      </div>

      <form class="form-grid two" autocomplete="off" onsubmit="savePdfSheet(event, '${escapeHtml(editSheetId)}')">
        <label>Class / Category
          <select name="className" required>
            ${classOptions(editing?.className || "Class 6")}
          </select>
        </label>

        <label>Subject
          <input name="subject" value="${escapeHtml(editing?.subject || "")}" placeholder="Mathematics / English / Science" required />
        </label>

        <label style="grid-column: 1 / -1;">PDF Title
          <input name="title" value="${escapeHtml(editing?.title || "")}" placeholder="Class sheet title" required />
        </label>

        <label style="grid-column: 1 / -1;">Description
          <textarea name="description" placeholder="Short description">${escapeHtml(editing?.description || "")}</textarea>
        </label>

        <div class="upload-control" style="grid-column: 1 / -1;">
          <span>Upload PDF File</span>
          <input class="hidden-file-input" id="pdfSheetFileInput" type="file" name="pdfFile" accept=".pdf" />
          <label class="upload-button" for="pdfSheetFileInput">Choose PDF</label>
          <small>${editing?.fileName ? `Current file: ${escapeHtml(editing.fileName)}` : "PDF files only. For this static version, keep file under 2MB."}</small>
        </div>

        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">${editing ? "Update PDF Sheet" : "Save PDF Sheet"}</button>
          ${editing ? `<button class="secondary-btn" type="button" onclick="renderPdfSheetsPanel()">Cancel Edit</button>` : ""}
        </div>
      </form>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>All Class Sheet PDFs</h3>
          <p>Class-wise PDF sheet list for students.</p>
        </div>
      </div>
      ${renderPdfSheetsTable(db.pdfSheets || [], true)}
    </div>
  `;
}

function savePdfSheet(event, editSheetId = "") {
  event.preventDefault();
  db = loadDB() || seedDB();
  ensureDBShape();

  const formElement = event.target;
  const form = Object.fromEntries(new FormData(formElement).entries());
  const file = formElement.querySelector('input[name="pdfFile"]')?.files?.[0];

  const finishSave = (dataUrl = null, fileName = null) => {
    if (editSheetId) {
      db.pdfSheets = (db.pdfSheets || []).map(sheet => {
        if (sheet.sheetId !== editSheetId) return sheet;
        return {
          ...sheet,
          className: normalizeClassName(form.className),
          subject: form.subject,
          title: form.title,
          description: form.description || "",
          fileName: fileName || sheet.fileName || "",
          dataUrl: dataUrl !== null ? dataUrl : (sheet.dataUrl || ""),
          updatedAt: new Date().toISOString()
        };
      });
    } else {
      db.pdfSheets.unshift({
        sheetId: uid("PDF"),
        className: normalizeClassName(form.className),
        subject: form.subject,
        title: form.title,
        description: form.description || "",
        fileName: fileName || "No PDF uploaded",
        dataUrl: dataUrl || "",
        updatedAt: new Date().toISOString()
      });
    }

    saveDB(db);
    renderPdfSheetsPanel();
  };

  if (file) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("Please upload PDF file only.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Please upload a PDF smaller than 2MB in this static version. Larger files need backend/database hosting.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => finishSave(reader.result, file.name);
    reader.readAsDataURL(file);
  } else {
    if (!editSheetId) {
      finishSave("", "No PDF uploaded");
    } else {
      finishSave(null, null);
    }
  }
}

function deletePdfSheet(sheetId) {
  if (!confirm("Delete this PDF sheet?")) return;
  db.pdfSheets = (db.pdfSheets || []).filter(sheet => sheet.sheetId !== sheetId);
  saveDB(db);
  renderPdfSheetsPanel();
}

function renderPdfSheetsTable(records, admin = false) {
  const sorted = [...records].sort((a, b) => {
    const classDiff = normalizeClassName(a.className).localeCompare(normalizeClassName(b.className));
    if (classDiff) return classDiff;
    return String(a.subject || "").localeCompare(String(b.subject || ""));
  });

  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Subject</th>
              <th>Title</th>
              <th>Description</th>
              <th>PDF</th>
              <th>Updated</th>
              ${admin ? "<th>Action</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${sorted.map(sheet => `
              <tr>
                <td>${escapeHtml(sheet.className)}</td>
                <td>${escapeHtml(sheet.subject)}</td>
                <td>${escapeHtml(sheet.title)}</td>
                <td>${escapeHtml(sheet.description || "")}</td>
                <td>
                  ${sheet.dataUrl ? `<a class="file-link" href="${sheet.dataUrl}" download="${escapeHtml(sheet.fileName || "class-sheet.pdf")}">Download PDF</a>` : "No PDF"}
                  <br><small>${escapeHtml(sheet.fileName || "")}</small>
                </td>
                <td>${formatDate(sheet.updatedAt)}</td>
                ${admin ? `
                  <td>
                    <div class="row-actions">
                      <button class="small-btn" onclick="renderPdfSheetsPanel('${escapeHtml(sheet.sheetId)}')">Edit</button>
                      <button class="small-btn" onclick="deletePdfSheet('${escapeHtml(sheet.sheetId)}')">Delete</button>
                    </div>
                  </td>
                ` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 7 : 6}" class="empty">No PDF sheets found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderClassRoutinePanel(editRoutineId = "") {
  if (!requireAdmin()) return;
  db = loadDB() || seedDB();
  ensureDBShape();

  const editing = (db.classRoutines || []).find(item => item.routineId === editRoutineId);

  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>${editing ? "Edit Class Routine" : "Set Class Routine"}</h3>
          <p>Admin can set class-based routine for Class 6 to SSC.</p>
        </div>
      </div>

      <form class="form-grid two" autocomplete="off" onsubmit="saveClassRoutine(event, '${escapeHtml(editRoutineId)}')">
        <label>Class / Category
          <select name="className" required>
            ${classOptions(editing?.className || "Class 6")}
          </select>
        </label>

        <label>Day
          <select name="day" required>
            ${dayOptions(editing?.day || "Saturday")}
          </select>
        </label>

        <label>Start Time
          <input type="time" name="startTime" value="${escapeHtml(editing?.startTime || "")}" required />
        </label>

        <label>End Time
          <input type="time" name="endTime" value="${escapeHtml(editing?.endTime || "")}" required />
        </label>

        <label>Subject
          <input name="subject" value="${escapeHtml(editing?.subject || "")}" placeholder="Subject name" required />
        </label>

        <label>Teacher
          <input name="teacher" value="${escapeHtml(editing?.teacher || "")}" placeholder="Teacher name" />
        </label>

        <label>Room
          <input name="room" value="${escapeHtml(editing?.room || "")}" placeholder="Room / Batch / Online" />
        </label>

        <label style="grid-column: 1 / -1;">Note
          <textarea name="note" placeholder="Optional routine note">${escapeHtml(editing?.note || "")}</textarea>
        </label>

        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">${editing ? "Update Routine" : "Save Routine"}</button>
          ${editing ? `<button class="secondary-btn" type="button" onclick="renderClassRoutinePanel()">Cancel Edit</button>` : ""}
        </div>
      </form>
    </div>

    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>All Class Routines</h3>
          <p>Routine list is separated by class and shown in student portal based on student class.</p>
        </div>
      </div>
      ${renderClassRoutineTable(db.classRoutines || [], true)}
    </div>
  `;
}

function saveClassRoutine(event, editRoutineId = "") {
  event.preventDefault();
  db = loadDB() || seedDB();
  ensureDBShape();

  const form = Object.fromEntries(new FormData(event.target).entries());

  const record = {
    routineId: editRoutineId || uid("RTN"),
    className: normalizeClassName(form.className),
    day: form.day,
    startTime: form.startTime,
    endTime: form.endTime,
    subject: form.subject,
    teacher: form.teacher || "",
    room: form.room || "",
    note: form.note || ""
  };

  if (editRoutineId) {
    db.classRoutines = (db.classRoutines || []).map(item => item.routineId === editRoutineId ? record : item);
  } else {
    db.classRoutines.push(record);
  }

  saveDB(db);
  renderClassRoutinePanel();
}

function deleteClassRoutine(routineId) {
  if (!confirm("Delete this routine?")) return;
  db.classRoutines = (db.classRoutines || []).filter(item => item.routineId !== routineId);
  saveDB(db);
  renderClassRoutinePanel();
}

function renderClassRoutineTable(records, admin = false) {
  const sorted = [...records].sort((a, b) => {
    const classDiff = normalizeClassName(a.className).localeCompare(normalizeClassName(b.className));
    if (classDiff) return classDiff;
    const dayDiff = ROUTINE_DAYS.indexOf(a.day) - ROUTINE_DAYS.indexOf(b.day);
    if (dayDiff) return dayDiff;
    return String(a.startTime || "").localeCompare(String(b.startTime || ""));
  });

  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Day</th>
              <th>Time</th>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Room</th>
              <th>Note</th>
              ${admin ? "<th>Action</th>" : ""}
            </tr>
          </thead>
          <tbody>
            ${sorted.map(item => `
              <tr>
                <td>${escapeHtml(item.className)}</td>
                <td>${escapeHtml(item.day)}</td>
                <td>${escapeHtml(item.startTime)} - ${escapeHtml(item.endTime)}</td>
                <td>${escapeHtml(item.subject)}</td>
                <td>${escapeHtml(item.teacher || "N/A")}</td>
                <td>${escapeHtml(item.room || "N/A")}</td>
                <td>${escapeHtml(item.note || "")}</td>
                ${admin ? `
                  <td>
                    <div class="row-actions">
                      <button class="small-btn" onclick="renderClassRoutinePanel('${escapeHtml(item.routineId)}')">Edit</button>
                      <button class="small-btn" onclick="deleteClassRoutine('${escapeHtml(item.routineId)}')">Delete</button>
                    </div>
                  </td>
                ` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 8 : 7}" class="empty">No routine found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDocumentsPanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Upload / Re-upload Documents</h3>
          <p>Attach student documents. Demo stores files inside browser localStorage, so use small PDF/image files.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveDocument(event)">
        <label>Student
          <select name="studentId" required>${studentOptions()}</select>
        </label>
        <label>Document Name
          <input name="name" placeholder="Birth Certificate / Marksheet" required />
        </label>
        <label>Document Type
          <input name="type" placeholder="PDF / Image / Form" required />
        </label>
        <label>Upload File
          <input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp" />
        </label>
        <button class="primary-btn" type="submit">Save Document</button>
      </form>
    </div>

    ${renderDocumentsTable(db.documents, true)}
  `;
}

function saveDocument(event) {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());
  const fileInput = form.querySelector('input[type="file"]');
  const file = fileInput.files[0];

  if (file && file.size > 1024 * 1024) {
    alert("Please upload a file smaller than 1MB in this demo version. Large files need backend/database storage.");
    return;
  }

  const baseRecord = {
    docId: uid("DOC"),
    studentId: data.studentId,
    name: data.name,
    type: data.type,
    updatedAt: new Date().toISOString(),
    fileName: file ? file.name : "No file uploaded",
    dataUrl: ""
  };

  if (!file) {
    db.documents.unshift(baseRecord);
    saveDB(db);
    renderDocumentsPanel();
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    db.documents.unshift({ ...baseRecord, dataUrl: reader.result });
    saveDB(db);
    renderDocumentsPanel();
  };
  reader.readAsDataURL(file);
}

function deleteDocument(docId) {
  db.documents = db.documents.filter(x => x.docId !== docId);
  saveDB(db);
  renderDocumentsPanel();
}

function documentLink(doc) {
  if (!doc.dataUrl) return `<span class="muted">No file</span>`;
  return `<a class="file-link" href="${doc.dataUrl}" download="${escapeHtml(doc.fileName)}">Download</a>`;
}

function renderDocumentsTable(records, admin = false) {
  return `
    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Document</th>${admin ? "<th>Student</th>" : ""}<th>Type</th><th>File</th><th>Updated</th>${admin ? "<th>Action</th>" : ""}</tr>
          </thead>
          <tbody>
            ${records.map(d => `
              <tr>
                <td>${escapeHtml(d.name)}</td>
                ${admin ? `<td>${escapeHtml(getStudentName(d.studentId))}</td>` : ""}
                <td>${escapeHtml(d.type)}</td>
                <td>${documentLink(d)}<br><small>${escapeHtml(d.fileName)}</small></td>
                <td>${formatDate(d.updatedAt)}</td>
                ${admin ? `<td><button class="small-btn" onclick="deleteDocument('${escapeHtml(d.docId)}')">Delete</button></td>` : ""}
              </tr>
            `).join("") || `<tr><td colspan="${admin ? 6 : 4}" class="empty">No documents found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderTeacherPanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Teacher Control Panel</h3>
          <p>Add class notice, task, instruction, or teacher note.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveTeacherNote(event)">
        <label>Notice Title
          <input name="title" placeholder="Weekly exam notice" required />
        </label>
        <label>Audience
          <input name="audience" placeholder="Class 9 / All Students" required />
        </label>
        <label>Due Date
          <input type="date" name="dueDate" value="${today()}" />
        </label>
        <label style="grid-column: 1 / -1;">Note
          <textarea name="note" placeholder="Write teacher instruction or notice..." required></textarea>
        </label>
        <button class="primary-btn" type="submit">Save Notice</button>
      </form>
    </div>

    <div class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr><th>Title</th><th>Audience</th><th>Due Date</th><th>Note</th><th>Action</th></tr>
          </thead>
          <tbody>
            ${db.teacherNotes.map(n => `
              <tr>
                <td>${escapeHtml(n.title)}</td>
                <td>${escapeHtml(n.audience)}</td>
                <td>${formatDate(n.dueDate)}</td>
                <td>${escapeHtml(n.note)}</td>
                <td><button class="small-btn" onclick="deleteTeacherNote('${escapeHtml(n.noteId)}')">Delete</button></td>
              </tr>
            `).join("") || `<tr><td colspan="5" class="empty">No teacher notes found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function saveTeacherNote(event) {
  event.preventDefault();
  const note = Object.fromEntries(new FormData(event.target).entries());
  db.teacherNotes.unshift({ noteId: uid("NOTE"), ...note });
  saveDB(db);
  renderTeacherPanel();
}

function deleteTeacherNote(noteId) {
  db.teacherNotes = db.teacherNotes.filter(x => x.noteId !== noteId);
  saveDB(db);
  renderTeacherPanel();
}

function renderSettingsPanel() {
  ensureDBShape();
  $("#adminContent").innerHTML = `
    <div class="panel-card">
      <div class="panel-title">
        <div>
          <h3>Portal Settings</h3>
          <p>Change website name, theme color, and admin password.</p>
        </div>
      </div>

      <form class="form-grid two" onsubmit="saveSettings(event)">
        <label>Website / Portal Name
          <input name="schoolName" value="${escapeHtml(db.settings.schoolName)}" required />
        </label>
        <label>Tagline
          <input name="tagline" value="${escapeHtml(db.settings.tagline)}" />
        </label>
        <label>Primary Color
          <input type="color" name="primaryColor" value="${escapeHtml(db.settings.primaryColor)}" />
        </label>
        <label>Accent Color
          <input type="color" name="accentColor" value="${escapeHtml(db.settings.accentColor)}" />
        </label>
        <div class="upload-control" style="grid-column: 1 / -1;">
          <span>Website Logo</span>
          <input class="hidden-file-input" id="portalLogoFileInput" type="file" name="logoFile" accept=".png,.jpg,.jpeg,.webp,.svg" onchange="openImageEditor(this.files[0], 'portalEditedLogo', { outputSize: 768, cropShape: 'wide' })" />
          <input type="hidden" id="portalEditedLogo" name="editedLogoDataUrl" data-preview="portalLogoPreview" />
          <label class="upload-button" for="portalLogoFileInput">Upload & Edit Logo</label>
        </div>
        <div class="admin-photo-preview" style="grid-column: 1 / -1;">
          <div id="portalLogoPreview">
            ${db.settings.logoDataUrl ? `<img src="${db.settings.logoDataUrl}" alt="Current logo">` : `<div class="mini-avatar">TC</div>`}
          </div>
          <div class="clean-preview-actions">
            <strong>Admin Logo Editor</strong>
            <button class="small-btn" type="button" onclick="removePortalLogo()">Remove Logo</button>
          </div>
        </div>
        <label>Admin Username
          <input name="adminUsername" value="${escapeHtml(db.admin.username)}" required />
        </label>
        <label>Admin Password
          <input name="adminPassword" type="password" value="${escapeHtml(db.admin.password)}" autocomplete="new-password" required />
        </label>

        <div style="grid-column: 1 / -1; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="primary-btn" type="submit">Save Settings</button>
          <button class="warning-btn" type="button" onclick="resetDemoData()">Reset Demo Data</button>
        </div>
      </form>
    </div>
  `;
}

function saveSettings(event) {
  event.preventDefault();
  const formElement = event.target;
  const form = Object.fromEntries(new FormData(formElement).entries());

  db.settings.schoolName = form.schoolName;
  db.settings.tagline = form.tagline;
  db.settings.primaryColor = form.primaryColor;
  db.settings.accentColor = form.accentColor;
  db.admin.username = form.adminUsername;
  db.admin.password = form.adminPassword;

  if (form.editedLogoDataUrl) {
    db.settings.logoDataUrl = form.editedLogoDataUrl;
  }

  saveDB(db);
  applyTheme(db.settings);
  renderAdmin("settings");
}

function removePortalLogo() {
  if (!confirm("Remove the website logo?")) return;
  db.settings.logoDataUrl = "";
  saveDB(db);
  applyTheme(db.settings);
  renderAdmin("settings");
}

function resetDemoData() {
  if (!confirm("Reset all portal data to demo version?")) return;
  localStorage.removeItem(DB_KEY);
  clearSession();
  db = seedDB();
  ensureDBShape();
  ensureAdminPasswordReset();
  setSession({ type: "admin", username: db.admin.username });
  renderAdmin("dashboard");
}

function renderStudentPortal(studentId) {
  const sessionStudentId = requireStudent();
  if (!sessionStudentId) return;

  db = loadDB() || seedDB();
  ensureDBShape();
  const student = db.students.find(s => s.id === studentId);

  if (!student) {
    clearSession();
    showLogin("student");
    return;
  }

  const attendance = db.attendance.filter(x => x.studentId === studentId);
  const weekly = db.weeklyExams.filter(x => x.studentId === studentId);
  const annual = db.annualResults.filter(x => x.studentId === studentId);
  const docs = db.documents.filter(x => x.studentId === studentId);
  const notes = db.teacherNotes;
  const feeYear = getCurrentYearText();
  const feeSummary = getStudentFeeSummary(studentId, feeYear);
  const feeRecords = getStudentFeeRecords(studentId);
  const studentPdfSheets = getPdfSheetsByClass(student.className);
  const studentRoutines = getRoutinesByClass(student.className);

  const present = attendance.filter(x => x.status === "Present").length;
  const percentage = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
  const latestAnnual = annual[0];

  $("#app").innerHTML = `
    <section class="dashboard">
      <div class="dashboard-top">
        <div>
          <h2>Student Portal</h2>
          <p>Welcome to ${escapeHtml(db.settings.schoolName)} student dashboard.</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${getSession()?.adminPreview ? `<button class="secondary-btn" onclick="setSession({type:'admin', username:'${escapeHtml(db.admin.username)}'}); renderAdmin('students')">Back to Admin</button>` : ""}
          <button class="secondary-btn" onclick="window.print()">Print Profile</button>
          <button class="danger-btn" onclick="logout()">Logout</button>
        </div>
      </div>

      <div class="student-profile">
        <aside class="profile-card">
          <div class="avatar ${student.photoDataUrl ? "has-photo" : ""}">
            ${student.photoDataUrl ? `<img src="${student.photoDataUrl}" alt="${escapeHtml(student.name)} profile picture">` : escapeHtml(getInitials(student.name))}
          </div>
          <h3>${escapeHtml(student.name)}</h3>
          <p class="student-school-name">${escapeHtml(db.settings.schoolName || "T@ZUL'S CARE")}</p>
          <p>${escapeHtml(student.className)} • Section ${escapeHtml(student.section)} • Roll ${escapeHtml(student.roll)}</p>
          <div class="info-list">
            <div><span>ID</span><strong>${escapeHtml(student.id)}</strong></div>
            <div><span>Status</span><strong>${escapeHtml(student.status)}</strong></div>
            <div><span>Guardian</span><strong>${escapeHtml(student.guardian || "N/A")}</strong></div>
            <div><span>Phone</span><strong>${escapeHtml(student.phone || "N/A")}</strong></div>
            <div><span>Email</span><strong>${escapeHtml(student.email || "N/A")}</strong></div>
          </div>
        </aside>

        <div>
          <div class="result-box">
            <div class="stat-card"><span>Attendance</span><strong>${percentage}%</strong></div>
            <div class="stat-card"><span>Weekly Exams</span><strong>${weekly.length}</strong></div>
            <div class="stat-card"><span>Annual GPA</span><strong>${escapeHtml(latestAnnual?.gpa || "N/A")}</strong></div>
            <div class="stat-card"><span>Fee Status</span><strong>${escapeHtml(feeSummary.status)}</strong></div>
            <div class="stat-card"><span>${escapeHtml(feeYear)} Total Paid</span><strong>৳${feeSummary.totalPaid.toLocaleString()}</strong></div>
            <div class="stat-card"><span>Outstanding</span><strong>৳${feeSummary.totalBalance.toLocaleString()}</strong></div>
            <div class="stat-card"><span>Class PDFs</span><strong>${studentPdfSheets.length}</strong></div>
            <div class="stat-card"><span>Routine Items</span><strong>${studentRoutines.length}</strong></div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <div>
                <h3>Personal Information</h3>
                <p>${escapeHtml(student.address || "No address added.")}</p>
              </div>
            </div>
          </div>

          <div class="panel-card fee-profile-status-card">
            <div class="panel-title">
              <div>
                <h3>Monthly Fee / Salary Status</h3>
                <p>
                  Current yearly payment status:
                  ${feeStatusBadge(feeSummary.status)}
                  ${feeSummary.status === "Active" ? " Salary paid." : " Inactive / arrears still available."}
                </p>
                <p>Total deposited in ${escapeHtml(feeYear)}: <b>৳${feeSummary.totalPaid.toLocaleString()}</b></p>
              </div>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <div>
                <h3>Teacher Notices</h3>
                <p>Latest notices and instructions from teacher/admin panel.</p>
              </div>
            </div>
            <div class="table-card">
              <div class="table-scroll">
                <table>
                  <thead><tr><th>Title</th><th>Audience</th><th>Date</th><th>Note</th></tr></thead>
                  <tbody>
                    ${notes.map(n => `
                      <tr>
                        <td>${escapeHtml(n.title)}</td>
                        <td>${escapeHtml(n.audience)}</td>
                        <td>${formatDate(n.dueDate)}</td>
                        <td>${escapeHtml(n.note)}</td>
                      </tr>
                    `).join("") || `<tr><td colspan="4" class="empty">No notices available.</td></tr>`}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="active" onclick="switchStudentTab(event, 'attendanceTab')">Attendance</button>
        <button onclick="switchStudentTab(event, 'weeklyTab')">Weekly Exam</button>
        <button onclick="switchStudentTab(event, 'annualTab')">Annual Result</button>
        <button onclick="switchStudentTab(event, 'feesTab')">Monthly Fees</button>
        <button onclick="switchStudentTab(event, 'docsTab')">Documents</button>
      </div>

      <div id="attendanceTab" class="student-tab">
        <div class="panel-card"><h3>Class Attendance</h3></div>
        ${renderAttendanceTable(attendance, false)}
      </div>

      <div id="weeklyTab" class="student-tab" style="display:none;">
        <div class="panel-card"><h3>Weekly Exam Results</h3></div>
        ${renderWeeklyTable(weekly, false)}
      </div>

      <div id="annualTab" class="student-tab" style="display:none;">
        <div class="panel-card"><h3>Annual Results</h3></div>
        ${renderAnnualTable(annual, false)}
      </div>

      <div id="feesTab" class="student-tab" style="display:none;">
        <div class="panel-card">
          <h3>Monthly Fee / Salary History</h3>
          <p>Total deposited in ${escapeHtml(feeYear)}: <b>৳${feeSummary.totalPaid.toLocaleString()}</b> | Outstanding balance: <b>৳${feeSummary.totalBalance.toLocaleString()}</b></p>
        </div>
        ${renderFeesTable(feeRecords, false)}
      </div>

      <div id="pdfSheetsTab" class="student-tab" style="display:none;">
        <div class="panel-card">
          <h3>Student Class PDF Sheets</h3>
          <p>PDF sheets uploaded for ${escapeHtml(normalizeClassName(student.className))}.</p>
        </div>
        ${renderPdfSheetsTable(studentPdfSheets, false)}
      </div>

      <div id="routineTab" class="student-tab" style="display:none;">
        <div class="panel-card">
          <h3>Student Class Routine</h3>
          <p>Routine set for ${escapeHtml(normalizeClassName(student.className))}.</p>
        </div>
        ${renderClassRoutineTable(studentRoutines, false)}
      </div>

      <div id="docsTab" class="student-tab" style="display:none;">
        <div class="panel-card"><h3>Student Documents</h3></div>
        ${renderDocumentsTable(docs, false)}
      </div>
    </section>
  `;
}

function switchStudentTab(event, id) {
  document.querySelectorAll(".student-tab").forEach(tab => tab.style.display = "none");
  document.querySelectorAll(".tabs button").forEach(btn => btn.classList.remove("active"));
  document.getElementById(id).style.display = "block";
  event.target.classList.add("active");
}


/* ==========================================================
   Admin Image Editor: Crop, Zoom, Move, and Save
   Used for website logo and student profile photos.
========================================================== */

const imageEditorState = {
  targetInputId: "",
  image: null,
  imageName: "",
  outputSize: 512,
  cropShape: "square",
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  dragging: false,
  lastX: 0,
  lastY: 0
};

function ensureImageEditorModal() {
  if (document.getElementById("imageEditorModal")) return;

  const modal = document.createElement("div");
  modal.id = "imageEditorModal";
  modal.className = "image-editor-modal";
  modal.innerHTML = `
    <div class="image-editor-box">
      <div class="image-editor-head">
        <div>
          <h3>Image Crop & Size Editor</h3>
          <p>Drag the image to move. Use zoom and size controls before saving.</p>
        </div>
        <button class="small-btn" type="button" onclick="closeImageEditor()">✕</button>
      </div>

      <div class="image-editor-layout">
        <div class="canvas-wrap">
          <canvas id="imageEditorCanvas" width="512" height="512"></canvas>
        </div>

        <div class="editor-controls">
          <label>Zoom / Bigger or Smaller
            <input type="range" id="editorZoom" min="0.5" max="3" step="0.01" value="1" oninput="updateEditorZoom(this.value)">
          </label>

          <label>Final Output Size
            <select id="editorOutputSize" onchange="updateEditorOutputSize(this.value)">
              <option value="256">Small - 256px</option>
              <option value="512" selected>Medium - 512px</option>
              <option value="768">Large - 768px</option>
              <option value="1024">Extra Large - 1024px</option>
            </select>
          </label>

          <label>Crop Shape
            <select id="editorCropShape" onchange="updateEditorCropShape(this.value)">
              <option value="square">Square Crop</option>
              <option value="circle">Circle Preview</option>
              <option value="wide">Wide Logo Crop</option>
            </select>
          </label>

          <div class="editor-button-grid">
            <button class="small-btn" type="button" onclick="moveEditorImage(0, -20)">Move Up</button>
            <button class="small-btn" type="button" onclick="moveEditorImage(0, 20)">Move Down</button>
            <button class="small-btn" type="button" onclick="moveEditorImage(-20, 0)">Move Left</button>
            <button class="small-btn" type="button" onclick="moveEditorImage(20, 0)">Move Right</button>
            <button class="small-btn" type="button" onclick="resetImageEditor()">Reset</button>
          </div>

          <button class="primary-btn" type="button" onclick="saveEditedImage()">Save Edited Image</button>
          <button class="secondary-btn" type="button" onclick="closeImageEditor()">Cancel</button>

          <p class="editor-note">
            This editor is available only inside the admin panel. Students cannot edit photos.
          </p>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const canvas = document.getElementById("imageEditorCanvas");
  canvas.addEventListener("mousedown", startEditorDrag);
  canvas.addEventListener("mousemove", dragEditorImage);
  canvas.addEventListener("mouseup", stopEditorDrag);
  canvas.addEventListener("mouseleave", stopEditorDrag);

  canvas.addEventListener("touchstart", startEditorDrag, { passive: false });
  canvas.addEventListener("touchmove", dragEditorImage, { passive: false });
  canvas.addEventListener("touchend", stopEditorDrag);
}

function getPointerPosition(event) {
  const canvas = document.getElementById("imageEditorCanvas");
  const rect = canvas.getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  return {
    x: point.clientX - rect.left,
    y: point.clientY - rect.top
  };
}

function openImageEditor(file, targetInputId, options = {}) {
  if (!file) return;

  ensureImageEditorModal();

  imageEditorState.targetInputId = targetInputId;
  imageEditorState.imageName = file.name || "edited-image.png";
  imageEditorState.outputSize = options.outputSize || 512;
  imageEditorState.cropShape = options.cropShape || "square";
  imageEditorState.zoom = 1;
  imageEditorState.offsetX = 0;
  imageEditorState.offsetY = 0;
  imageEditorState.dragging = false;

  document.getElementById("editorZoom").value = "1";
  document.getElementById("editorOutputSize").value = String(imageEditorState.outputSize);
  document.getElementById("editorCropShape").value = imageEditorState.cropShape;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      imageEditorState.image = img;
      document.getElementById("imageEditorModal").classList.add("show");
      drawImageEditor();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function closeImageEditor() {
  document.getElementById("imageEditorModal")?.classList.remove("show");
}

function updateEditorZoom(value) {
  imageEditorState.zoom = Number(value);
  drawImageEditor();
}

function updateEditorOutputSize(value) {
  imageEditorState.outputSize = Number(value);
  drawImageEditor();
}

function updateEditorCropShape(value) {
  imageEditorState.cropShape = value;
  drawImageEditor();
}

function moveEditorImage(x, y) {
  imageEditorState.offsetX += x;
  imageEditorState.offsetY += y;
  drawImageEditor();
}

function resetImageEditor() {
  imageEditorState.zoom = 1;
  imageEditorState.offsetX = 0;
  imageEditorState.offsetY = 0;
  document.getElementById("editorZoom").value = "1";
  drawImageEditor();
}

function startEditorDrag(event) {
  event.preventDefault();
  const pos = getPointerPosition(event);
  imageEditorState.dragging = true;
  imageEditorState.lastX = pos.x;
  imageEditorState.lastY = pos.y;
}

function dragEditorImage(event) {
  if (!imageEditorState.dragging) return;
  event.preventDefault();

  const pos = getPointerPosition(event);
  imageEditorState.offsetX += pos.x - imageEditorState.lastX;
  imageEditorState.offsetY += pos.y - imageEditorState.lastY;
  imageEditorState.lastX = pos.x;
  imageEditorState.lastY = pos.y;
  drawImageEditor();
}

function stopEditorDrag() {
  imageEditorState.dragging = false;
}

function drawImageEditor() {
  const canvas = document.getElementById("imageEditorCanvas");
  const ctx = canvas.getContext("2d");
  const img = imageEditorState.image;
  if (!img) return;

  const isWide = imageEditorState.cropShape === "wide";
  canvas.width = isWide ? 768 : 512;
  canvas.height = 512;

  const cw = canvas.width;
  const ch = canvas.height;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, cw, ch);

  const baseScale = Math.max(cw / img.width, ch / img.height);
  const scale = baseScale * imageEditorState.zoom;
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const x = (cw - drawW) / 2 + imageEditorState.offsetX;
  const y = (ch - drawH) / 2 + imageEditorState.offsetY;

  ctx.save();

  if (imageEditorState.cropShape === "circle") {
    ctx.beginPath();
    ctx.arc(cw / 2, ch / 2, Math.min(cw, ch) / 2 - 2, 0, Math.PI * 2);
    ctx.clip();
  }

  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 4;

  if (imageEditorState.cropShape === "circle") {
    ctx.beginPath();
    ctx.arc(cw / 2, ch / 2, Math.min(cw, ch) / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeRect(2, 2, cw - 4, ch - 4);
  }

  // No text overlay is drawn on the image preview, keeping the editor clean.
}

function saveEditedImage() {
  const previewCanvas = document.getElementById("imageEditorCanvas");
  if (!previewCanvas || !imageEditorState.image) return;

  const outputCanvas = document.createElement("canvas");
  const isWide = imageEditorState.cropShape === "wide";
  outputCanvas.width = isWide ? Math.round(imageEditorState.outputSize * 1.5) : imageEditorState.outputSize;
  outputCanvas.height = imageEditorState.outputSize;

  const outCtx = outputCanvas.getContext("2d");

  if (imageEditorState.cropShape === "circle") {
    outCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
    outCtx.save();
    outCtx.beginPath();
    outCtx.arc(outputCanvas.width / 2, outputCanvas.height / 2, Math.min(outputCanvas.width, outputCanvas.height) / 2, 0, Math.PI * 2);
    outCtx.clip();
    outCtx.drawImage(previewCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
    outCtx.restore();
  } else {
    outCtx.drawImage(previewCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
  }

  const dataUrl = outputCanvas.toDataURL("image/png", 0.95);
  const hiddenInput = document.getElementById(imageEditorState.targetInputId);

  if (hiddenInput) {
    hiddenInput.value = dataUrl;
    const previewId = hiddenInput.dataset.preview;
    if (previewId) {
      const preview = document.getElementById(previewId);
      if (preview) preview.innerHTML = `<img src="${dataUrl}" alt="Edited image preview">`;
    }
  }

  closeImageEditor();
}

function boot() {
  document.getElementById("year").textContent = new Date().getFullYear();
  db = seedDB();
  ensureDBShape();
  ensureAdminPasswordReset();

  const session = getSession();
  if (session?.type === "admin") {
    renderAdmin("dashboard");
  } else if (session?.type === "student") {
    renderStudentPortal(session.studentId);
  } else {
    showHome();
  }
}

boot();
