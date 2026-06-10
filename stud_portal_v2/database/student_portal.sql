-- =====================================================================
--  DBMS MINI PROJECT  :  STUDENT PORTAL MANAGEMENT SYSTEM
--  RDBMS             :  MySQL 8.x  (also runs on MariaDB 10.x)
--  FILE              :  student_portal.sql
--  DESCRIPTION       :  Full schema + sample data + queries + trigger
--                       + stored procedure + view + academic report.
--  HOW TO RUN        :  Open in MySQL Workbench  ->  File > Open SQL Script
--                       ->  select this file  ->  click the lightning bolt
--                       (Execute All). Run top-to-bottom in one pass.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0.  CREATE AND SELECT THE DATABASE
-- ---------------------------------------------------------------------
DROP DATABASE IF EXISTS student_portal;
CREATE DATABASE student_portal;
USE student_portal;

-- ---------------------------------------------------------------------
-- 1.  TABLE : Users        (login accounts for Students and Admin)
-- ---------------------------------------------------------------------
CREATE TABLE Users (
    user_id      INT AUTO_INCREMENT PRIMARY KEY,
    username     VARCHAR(50)  NOT NULL UNIQUE,
    password     VARCHAR(255) NOT NULL,
    role         ENUM('Student','Admin') NOT NULL,
    email        VARCHAR(100) NOT NULL UNIQUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 2.  TABLE : StudentProfiles   (1 : 1 with a Student Users row)
-- ---------------------------------------------------------------------
CREATE TABLE StudentProfiles (
    student_id             INT AUTO_INCREMENT PRIMARY KEY,
    user_id                INT NOT NULL UNIQUE,           -- enforces 1:1 with Users
    usn                    VARCHAR(20) NOT NULL UNIQUE,   -- University Seat Number
    first_name             VARCHAR(50) NOT NULL,
    last_name              VARCHAR(50),
    dob                    DATE,
    gender                 ENUM('Male','Female','Other'),
    phone                  VARCHAR(15),
    branch                 VARCHAR(50),
    semester               INT,
    attendance_percentage  DECIMAL(5,2) DEFAULT 0.00,     -- maintained by trigger
    CONSTRAINT fk_profile_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------
-- 3.  TABLE : Courses
-- ---------------------------------------------------------------------
CREATE TABLE Courses (
    course_id    INT AUTO_INCREMENT PRIMARY KEY,
    course_code  VARCHAR(15)  NOT NULL UNIQUE,
    course_name  VARCHAR(100) NOT NULL,
    credits      INT,
    semester     INT,
    instructor   VARCHAR(100)
);

-- ---------------------------------------------------------------------
-- 4.  TABLE : Attendance   (each row = one class marked for one student)
-- ---------------------------------------------------------------------
CREATE TABLE Attendance (
    attendance_id    INT AUTO_INCREMENT PRIMARY KEY,
    student_id       INT NOT NULL,
    course_id        INT NOT NULL,
    attendance_date  DATE NOT NULL,
    status           ENUM('Present','Absent') NOT NULL,
    CONSTRAINT fk_att_student
        FOREIGN KEY (student_id) REFERENCES StudentProfiles(student_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_att_course
        FOREIGN KEY (course_id)  REFERENCES Courses(course_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------
-- 5.  TABLE : Assignments  (an assignment belongs to one course)
-- ---------------------------------------------------------------------
CREATE TABLE Assignments (
    assignment_id  INT AUTO_INCREMENT PRIMARY KEY,
    course_id      INT NOT NULL,
    title          VARCHAR(150) NOT NULL,
    description    TEXT,
    due_date       DATE,
    max_marks      INT,
    CONSTRAINT fk_asg_course
        FOREIGN KEY (course_id) REFERENCES Courses(course_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------
-- 6.  TABLE : Submissions  (one row per (student, assignment) pair)
-- ---------------------------------------------------------------------
CREATE TABLE Submissions (
    submission_id    INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id    INT NOT NULL,
    student_id       INT NOT NULL,
    submission_date  DATE,
    status           ENUM('Submitted','Pending') NOT NULL DEFAULT 'Pending',
    marks_obtained   INT,
    CONSTRAINT fk_sub_assignment
        FOREIGN KEY (assignment_id) REFERENCES Assignments(assignment_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_sub_student
        FOREIGN KEY (student_id)    REFERENCES StudentProfiles(student_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_student_assignment UNIQUE (assignment_id, student_id)
);

-- =====================================================================
--  SAMPLE DATA   (at least 5 records per table)
-- =====================================================================

-- 1) Users : 5 students + 1 admin
INSERT INTO Users (username, password, role, email) VALUES
('admin',     'Admin@123',  'Admin',   'admin@sit.ac.in'),
('shashank',  'Pass@101',   'Student', 'shashank@sit.ac.in'),
('punith',    'Pass@102',   'Student', 'punith@sit.ac.in'),
('suprith',   'Pass@103',   'Student', 'suprith@sit.ac.in'),
('ananya',    'Pass@104',   'Student', 'ananya@sit.ac.in'),
('rahul',     'Pass@105',   'Student', 'rahul@sit.ac.in');

-- 2) StudentProfiles : 5 students  (user_id 2..6 are the Student accounts)
INSERT INTO StudentProfiles
   (user_id, usn, first_name, last_name, dob, gender, phone, branch, semester) VALUES
(2, '1SI23CS001', 'Shashank', 'K S',   '2003-04-12', 'Male',   '9876500001', 'CSE', 3),
(3, '1SI23CS002', 'Punith',   'M',     '2003-07-23', 'Male',   '9876500002', 'CSE', 3),
(4, '1SI23CS003', 'Suprith',  'M S',   '2002-11-05', 'Male',   '9876500003', 'CSE', 3),
(5, '1SI23CS004', 'Ananya',   'R',     '2003-01-19', 'Female', '9876500004', 'CSE', 3),
(6, '1SI23CS005', 'Rahul',    'Gowda', '2002-09-30', 'Male',   '9876500005', 'CSE', 3);

-- 3) Courses : 5 courses
INSERT INTO Courses (course_code, course_name, credits, semester, instructor) VALUES
('CS31', 'Data Structures',          4, 3, 'Dr. Sumalatha Aradhya'),
('CS32', 'Database Management',      4, 3, 'Prof. Ramesh Kumar'),
('CS33', 'Operating Systems',        4, 3, 'Dr. Latha N'),
('CS34', 'Computer Networks',        3, 3, 'Prof. Kavya S'),
('CS35', 'Object Oriented Concepts', 3, 3, 'Dr. Manjunath B');

-- 4) Assignments : 5 (one per course)
INSERT INTO Assignments (course_id, title, description, due_date, max_marks) VALUES
(1, 'Stack & Queue Implementation', 'Implement stack and queue using arrays.', '2025-09-10', 20),
(2, 'ER to Schema Mapping',         'Map a given ER diagram to relations.',   '2025-09-12', 20),
(3, 'CPU Scheduling Simulation',    'Simulate FCFS and SJF scheduling.',      '2025-09-15', 20),
(4, 'Socket Programming',           'Build a TCP client-server chat.',        '2025-09-18', 20),
(5, 'Inheritance Case Study',       'Model a vehicle hierarchy in Java.',     '2025-09-20', 20);

-- ---------------------------------------------------------------------
-- TRIGGER  (created BEFORE attendance inserts so percentages auto-fill)
-- ---------------------------------------------------------------------
DELIMITER $$
CREATE TRIGGER trg_update_attendance_pct
AFTER INSERT ON Attendance
FOR EACH ROW
BEGIN
    DECLARE total_classes   INT DEFAULT 0;
    DECLARE present_classes INT DEFAULT 0;

    SELECT COUNT(*) INTO total_classes
        FROM Attendance
        WHERE student_id = NEW.student_id;

    SELECT COUNT(*) INTO present_classes
        FROM Attendance
        WHERE student_id = NEW.student_id AND status = 'Present';

    UPDATE StudentProfiles
        SET attendance_percentage = ROUND((present_classes / total_classes) * 100, 2)
        WHERE student_id = NEW.student_id;
END$$
DELIMITER ;

-- 5) Attendance : 5 classes per student (25 rows total)
--    The trigger recomputes attendance_percentage on every insert.
--    Resulting %:  S1=80  S2=60  S3=100  S4=40  S5=80
INSERT INTO Attendance (student_id, course_id, attendance_date, status) VALUES
-- Student 1 -> 4 Present / 5  = 80%
(1,1,'2025-08-01','Present'),(1,2,'2025-08-02','Present'),
(1,3,'2025-08-03','Present'),(1,4,'2025-08-04','Absent'),
(1,5,'2025-08-05','Present'),
-- Student 2 -> 3 Present / 5  = 60%  (below 75)
(2,1,'2025-08-01','Present'),(2,2,'2025-08-02','Absent'),
(2,3,'2025-08-03','Present'),(2,4,'2025-08-04','Absent'),
(2,5,'2025-08-05','Present'),
-- Student 3 -> 5 Present / 5  = 100%
(3,1,'2025-08-01','Present'),(3,2,'2025-08-02','Present'),
(3,3,'2025-08-03','Present'),(3,4,'2025-08-04','Present'),
(3,5,'2025-08-05','Present'),
-- Student 4 -> 2 Present / 5  = 40%  (below 75)
(4,1,'2025-08-01','Absent'),(4,2,'2025-08-02','Present'),
(4,3,'2025-08-03','Absent'),(4,4,'2025-08-04','Absent'),
(4,5,'2025-08-05','Present'),
-- Student 5 -> 4 Present / 5  = 80%
(5,1,'2025-08-01','Present'),(5,2,'2025-08-02','Present'),
(5,3,'2025-08-03','Absent'),(5,4,'2025-08-04','Present'),
(5,5,'2025-08-05','Present');

-- 6) Submissions : 10 rows (mix of Submitted / Pending)
INSERT INTO Submissions (assignment_id, student_id, submission_date, status, marks_obtained) VALUES
(1, 1, '2025-09-09', 'Submitted', 18),
(2, 1, NULL,         'Pending',   NULL),
(1, 2, '2025-09-10', 'Submitted', 15),
(3, 2, NULL,         'Pending',   NULL),
(2, 3, '2025-09-11', 'Submitted', 19),
(4, 3, '2025-09-17', 'Submitted', 17),
(3, 4, NULL,         'Pending',   NULL),
(5, 4, NULL,         'Pending',   NULL),
(5, 5, '2025-09-19', 'Submitted', 16),
(4, 5, NULL,         'Pending',   NULL);

-- =====================================================================
--  8.  DISTINCTIVE SQL QUERIES
-- =====================================================================

-- Query 8a : Students whose overall attendance is below 75%
SELECT  sp.usn                                   AS USN,
        CONCAT(sp.first_name,' ',sp.last_name)   AS student_name,
        sp.branch,
        sp.semester,
        sp.attendance_percentage                 AS attendance_pct
FROM    StudentProfiles sp
WHERE   sp.attendance_percentage < 75
ORDER BY sp.attendance_percentage ASC;

-- Query 8b : Students who still have pending (unsubmitted) assignments
SELECT  sp.usn                                   AS USN,
        CONCAT(sp.first_name,' ',sp.last_name)   AS student_name,
        c.course_name,
        a.title                                  AS pending_assignment,
        a.due_date
FROM    Submissions s
JOIN    StudentProfiles sp ON s.student_id   = sp.student_id
JOIN    Assignments    a   ON s.assignment_id = a.assignment_id
JOIN    Courses        c   ON a.course_id     = c.course_id
WHERE   s.status = 'Pending'
ORDER BY sp.usn, a.due_date;

-- =====================================================================
--  10.  STORED PROCEDURE : GetStudentReport(student_id)
-- =====================================================================
DELIMITER $$
CREATE PROCEDURE GetStudentReport(IN p_student_id INT)
BEGIN
    SELECT
        sp.student_id,
        sp.usn,
        CONCAT(sp.first_name,' ',sp.last_name) AS student_name,
        sp.branch,
        sp.semester,
        sp.attendance_percentage,
        (SELECT COUNT(*) FROM Submissions s
            WHERE s.student_id = sp.student_id AND s.status = 'Submitted')
            AS assignments_submitted,
        (SELECT COUNT(*) FROM Submissions s
            WHERE s.student_id = sp.student_id AND s.status = 'Pending')
            AS assignments_pending,
        CASE WHEN sp.attendance_percentage < 75
             THEN 'Not Eligible (Shortage)'
             ELSE 'Eligible' END               AS eligibility
    FROM StudentProfiles sp
    WHERE sp.student_id = p_student_id;
END$$
DELIMITER ;

-- Demo call : full report card for student_id = 2 (Punith, 60%)
CALL GetStudentReport(2);

-- =====================================================================
--  11.  VIEW : StudentDashboardView  (one consolidated dashboard row/student)
-- =====================================================================
CREATE OR REPLACE VIEW StudentDashboardView AS
SELECT
    sp.student_id,
    sp.usn,
    CONCAT(sp.first_name,' ',sp.last_name) AS student_name,
    sp.branch,
    sp.semester,
    sp.attendance_percentage,
    SUM(CASE WHEN s.status = 'Submitted' THEN 1 ELSE 0 END) AS submitted_count,
    SUM(CASE WHEN s.status = 'Pending'   THEN 1 ELSE 0 END) AS pending_count
FROM StudentProfiles sp
LEFT JOIN Submissions s ON sp.student_id = s.student_id
GROUP BY sp.student_id, sp.usn, student_name,
         sp.branch, sp.semester, sp.attendance_percentage;

-- Use the view (this is what the Student Dashboard screen would read):
SELECT * FROM StudentDashboardView ORDER BY usn;

-- =====================================================================
--  12.  STUDENT ACADEMIC REPORT
--       (student details + attendance % + submitted + pending + status)
-- =====================================================================
SELECT
    sp.usn                                          AS 'USN',
    CONCAT(sp.first_name,' ',sp.last_name)          AS 'Student Name',
    sp.branch                                       AS 'Branch',
    sp.semester                                     AS 'Sem',
    sp.attendance_percentage                        AS 'Attendance %',
    SUM(CASE WHEN s.status='Submitted' THEN 1 ELSE 0 END) AS 'Assignments Submitted',
    SUM(CASE WHEN s.status='Pending'   THEN 1 ELSE 0 END) AS 'Pending Assignments',
    CASE WHEN sp.attendance_percentage < 75
         THEN 'Detention Risk'
         ELSE 'Eligible' END                        AS 'Final Status'
FROM StudentProfiles sp
LEFT JOIN Submissions s ON sp.student_id = s.student_id
GROUP BY sp.student_id, sp.usn, sp.first_name, sp.last_name,
         sp.branch, sp.semester, sp.attendance_percentage
ORDER BY sp.usn;

-- =====================================================================
--  13.  DASHBOARD STATISTICS (admin home screen)
-- =====================================================================
SELECT
    (SELECT COUNT(*) FROM StudentProfiles)                       AS total_students,
    (SELECT COUNT(*) FROM Courses)                               AS total_courses,
    (SELECT COUNT(*) FROM Assignments)                           AS total_assignments,
    (SELECT ROUND(AVG(attendance_percentage),2)
            FROM StudentProfiles)                                AS avg_attendance,
    (SELECT COUNT(*) FROM StudentProfiles
            WHERE attendance_percentage < 75)                    AS students_short_of_attendance,
    (SELECT COUNT(*) FROM Submissions WHERE status='Pending')    AS total_pending_submissions;

-- =====================================================================
--  END OF SCRIPT
-- =====================================================================
