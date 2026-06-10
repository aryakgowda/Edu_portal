# Student Portal Management System

A full-stack mini project: **React.js** (frontend) + **Node.js / Express.js** (REST API) + **MySQL** (database).
It provides role-based logins for **Students** and **Admins**, with modules for student profiles,
course management, attendance, assignments and dashboards.

This repository also satisfies the **DBMS mini-project** requirements: a normalized (3NF) schema,
6 entities with primary/foreign keys, sample data, complex queries, a **view**, a **trigger** and a
**stored procedure** — all in `database/student_portal.sql`.

---

## 1. Folder Structure

```
student-portal/
├── database/
│   └── student_portal.sql        # full schema + seed + view + trigger + procedure + queries
├── backend/                      # Express REST API
│   ├── src/
│   │   ├── server.js             # app entry
│   │   ├── db.js                 # MySQL connection pool
│   │   ├── middleware/auth.js    # JWT + role guard
│   │   └── routes/               # auth, students, courses, attendance, assignments, dashboard
│   ├── .env.example
│   └── package.json
└── frontend/                     # React + Vite SPA
    ├── src/
    │   ├── pages/                # Login, Dashboard, Students, Courses, Attendance, Assignments
    │   ├── components/           # Navbar, ProtectedRoute
    │   ├── api.js, auth.jsx, App.jsx, main.jsx, styles.css
    ├── vite.config.js            # dev proxy /api -> http://localhost:5000
    └── package.json
```

---

## 2. Prerequisites

- **Node.js** 18+ and npm
- **MySQL** 8.x (or MariaDB 10.x) with **MySQL Workbench**

---

## 3. Set up the Database

Open **MySQL Workbench** → open `database/student_portal.sql` → **Execute All**.
This creates the `student_portal` database, all tables, sample data, the view, the trigger and the
stored procedure. (From a terminal you can instead run: `mysql -u root -p < database/student_portal.sql`.)

---

## 4. Run the Backend (port 5000)

```bash
cd backend
npm install
cp .env.example .env          # then edit .env with your MySQL user/password
npm start                     # or: npm run dev  (auto-reload)
```

Verify it is up: open <http://localhost:5000/api/health> → `{"status":"ok","db":"connected"}`.

---

## 5. Run the Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies all `/api/...` calls to the backend on
port 5000, so no extra configuration is needed.

---

## 6. Demo Logins

| Role    | Username   | Password   |
|---------|------------|------------|
| Admin   | `admin`    | `Admin@123` |
| Student | `shashank` | `Pass@101`  |
| Student | `punith`   | `Pass@102`  |
| Student | `ananya`   | `Pass@104`  |

> Passwords are stored in plain text to keep the seed data runnable for a college demo.
> In production, store a bcrypt hash and compare with `bcrypt.compare()`.

---

## 7. Features by Role

**Admin**
- Dashboard: live statistics, the `StudentDashboardView`, the *below-75% attendance* list and the *pending assignments* list.
- Students: list / add / delete profiles (adding a student also creates the login account).
- Courses: list / add / delete courses.
- Attendance: mark attendance — the database **trigger** recomputes each student's attendance % automatically.
- Assignments: list / add assignments and view all pending submissions.

**Student**
- Personal dashboard built from the `GetStudentReport` **stored procedure**: attendance %, submitted/pending counts and eligibility.
- Own attendance log and own assignment list. Students cannot read other students' data (enforced server-side).

---

## 8. REST API Summary

| Method | Endpoint                         | Access  | Purpose |
|--------|----------------------------------|---------|---------|
| POST   | `/api/auth/login`                | public  | Login (returns JWT + role) |
| GET    | `/api/dashboard/stats`           | admin   | Aggregate statistics |
| GET    | `/api/dashboard/view`            | admin   | `StudentDashboardView` |
| GET    | `/api/students`                  | admin   | List profiles |
| POST   | `/api/students`                  | admin   | Create student + account |
| DELETE | `/api/students/:id`              | admin   | Delete student (cascades) |
| GET    | `/api/students/:id/report`       | self/admin | `GetStudentReport` procedure |
| GET    | `/api/courses`                   | auth    | List courses |
| POST   | `/api/courses`                   | admin   | Add course |
| POST   | `/api/attendance`                | admin   | Mark attendance (fires trigger) |
| GET    | `/api/attendance/below75`        | admin   | Complex query #1 |
| GET    | `/api/attendance/student/:id`    | self/admin | Attendance log |
| GET    | `/api/assignments`               | auth    | List assignments |
| POST   | `/api/assignments`               | admin   | Add assignment |
| GET    | `/api/assignments/pending`       | admin   | Complex query #2 |
| GET    | `/api/assignments/student/:id`   | self/admin | Submission status |

---

## 9. Database Objects (mapping to mini-project requirements)

| Requirement | Where |
|-------------|-------|
| ≥ 5 entities with PK/FK | `Users, StudentProfiles, Courses, Attendance, Assignments, Submissions` (6) |
| Normalized to 3NF | see the DBMS report; relations are in 3NF/BCNF |
| ≥ 5 records per table | seed `INSERT`s in the SQL script |
| ≥ 2 complex queries | below-75% attendance; pending assignments |
| ≥ 1 view | `StudentDashboardView` |
| ≥ 1 trigger | `trg_update_attendance_pct` (auto attendance %) |
| ≥ 1 stored procedure | `GetStudentReport(student_id)` |
| Sample student report | Section 12 query in the SQL script + `/students/:id/report` |

All SQL in `database/student_portal.sql` and every backend endpoint were executed and verified
against a live MySQL/MariaDB server.
