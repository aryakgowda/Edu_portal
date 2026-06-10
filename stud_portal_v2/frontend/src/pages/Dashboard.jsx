import { useEffect, useState, useRef } from "react";
import api from "../api.js";
import { useAuth } from "../auth.jsx";

/* ============================================================
   TIMETABLE DATA + COMPONENT
   ============================================================ */
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMES = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

const TIMETABLE_DATA = {
  Mon: [
    { time: "08:00", subject: "Data Structures", code: "21CS42", room: "CS-101", color: "c0" },
    { time: "10:00", subject: "Discrete Math", code: "21MA41", room: "MA-201", color: "c3" },
    { time: "14:00", subject: "OOP with Java", code: "21CS44", room: "CS-Lab1", color: "c1" },
  ],
  Tue: [
    { time: "09:00", subject: "Computer Networks", code: "21CS51", room: "CS-201", color: "c2" },
    { time: "11:00", subject: "DBMS", code: "21CS52", room: "CS-301", color: "c4" },
    { time: "15:00", subject: "OS Lab", code: "21CSL57", room: "Sys-Lab", color: "c5" },
  ],
  Wed: [
    { time: "08:00", subject: "OOP with Java", code: "21CS44", room: "CS-Lab1", color: "c1" },
    { time: "10:00", subject: "Computer Networks", code: "21CS51", room: "CS-201", color: "c2" },
    { time: "13:00", subject: "Data Structures", code: "21CS42", room: "CS-101", color: "c0" },
  ],
  Thu: [
    { time: "09:00", subject: "DBMS", code: "21CS52", room: "CS-301", color: "c4" },
    { time: "11:00", subject: "Discrete Math", code: "21MA41", room: "MA-201", color: "c3" },
    { time: "14:00", subject: "DBMS Lab", code: "21CSL58", room: "DB-Lab", color: "c5" },
  ],
  Fri: [
    { time: "08:00", subject: "Computer Networks", code: "21CS51", room: "CS-201", color: "c2" },
    { time: "10:00", subject: "Data Structures", code: "21CS42", room: "CS-101", color: "c0" },
    { time: "15:00", subject: "OOP with Java", code: "21CS44", room: "CS-Lab1", color: "c1" },
  ],
};

function getTodayIndex() {
  const d = new Date().getDay();
  return d >= 1 && d <= 5 ? d - 1 : -1;
}

function getDateForDayOfWeek(dayIdx) {
  const today = new Date();
  const todayDow = today.getDay();
  const diff = (dayIdx + 1) - todayDow;
  const d = new Date(today);
  d.setDate(today.getDate() + diff);
  return d;
}

function TimetablePanel() {
  const todayIdx = getTodayIndex();
  const nowRef = useRef(null);
  const currentHour = new Date().getHours();
  const currentMinute = new Date().getMinutes();

  useEffect(() => {
    if (nowRef.current) nowRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  function nowPosition(slotHour) {
    if (todayIdx < 0) return null;
    if (currentHour === slotHour) return (currentMinute / 60) * 100;
    return null;
  }

  return (
    <div className="tt-section">
      <div className="tt-week-nav">
        <span className="tt-week-label">
          📅 Week of {getDateForDayOfWeek(0).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
          {" "}— {getDateForDayOfWeek(4).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
        </span>
      </div>
      <div className="tt-grid">
        <div className="tt-day-header" style={{ borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontSize: "0.6rem", color: "var(--muted)" }}>TIME</span>
        </div>
        {DAYS.map((d, i) => {
          const dt = getDateForDayOfWeek(i);
          const isToday = i === todayIdx;
          return (
            <div key={d} className={"tt-day-header" + (isToday ? " today" : "")}>
              <span className="day-num">{dt.getDate()}</span>
              {d}
            </div>
          );
        })}
        <div className="tt-time-col">
          {TIMES.map((t) => <div key={t} className="tt-time-slot">{t}</div>)}
        </div>
        {DAYS.map((day, dayIdx) => {
          const classes = TIMETABLE_DATA[day] || [];
          const isToday = dayIdx === todayIdx;
          return (
            <div key={day} className="tt-day-col">
              {TIMES.map((t, slotIdx) => {
                const slotHour = parseInt(t.split(":")[0]);
                const cls = classes.find((c) => c.time === t);
                const nowPct = nowPosition(slotHour);
                return (
                  <div key={t} className={"tt-cell" + (isToday ? " today-col" : "")}
                    ref={nowPct !== null ? nowRef : null} style={{ position: "relative" }}>
                    {cls && (
                      <div className={"tt-class " + cls.color}
                        style={{ animationDelay: `${slotIdx * 0.04 + dayIdx * 0.02}s` }}
                        title={`${cls.subject} — ${cls.room}`}>
                        <span>{cls.subject}</span>
                        <span className="tt-class-code">{cls.code}</span>
                        <span className="tt-class-room">📍 {cls.room}</span>
                      </div>
                    )}
                    {isToday && nowPct !== null && (
                      <div className="tt-now-indicator" style={{ top: `${nowPct}%` }} />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      {todayIdx >= 0
        ? <p style={{ marginTop: 14, fontSize: "0.8rem", color: "var(--muted)" }}>🔴 Red line shows current time &nbsp;·&nbsp; Today is <strong style={{ color: "var(--primary)" }}>{DAY_NAMES[todayIdx]}</strong></p>
        : <p style={{ marginTop: 14, fontSize: "0.8rem", color: "var(--muted)" }}>Enjoy the weekend! Next class day is Monday.</p>}
    </div>
  );
}

/* ============================================================
   FEES
   ============================================================ */
const FEES_BREAKDOWN = [
  { name: "Tuition Fee",       desc: "Sem 5 · Academic year 2024–25",    amount: 45000, status: "paid",    due: "Jul 15, 2024" },
  { name: "Lab Fee",           desc: "Laboratory usage & consumables",    amount: 8000,  status: "paid",    due: "Jul 15, 2024" },
  { name: "Library Fee",       desc: "Annual library subscription",       amount: 2000,  status: "paid",    due: "Jul 15, 2024" },
  { name: "Exam Fee",          desc: "Sem 5 end-semester examination",    amount: 3500,  status: "pending", due: "Nov 01, 2024" },
  { name: "Development Fee",   desc: "Campus infrastructure & upkeep",   amount: 5000,  status: "pending", due: "Nov 01, 2024" },
  { name: "Sports & Activity", desc: "Annual sports & cultural events",   amount: 1500,  status: "overdue", due: "Sep 30, 2024" },
];

const FEES_TRANSACTIONS = [
  { name: "Tuition Fee Payment",  date: "Jul 14, 2024", amount: 45000, type: "in",  ref: "TXN20240714001" },
  { name: "Lab & Library Bundle", date: "Jul 14, 2024", amount: 10000, type: "in",  ref: "TXN20240714002" },
  { name: "Late Payment Waiver",  date: "Jul 10, 2024", amount: 200,   type: "in",  ref: "WAV20240710" },
  { name: "Sports Reg. Penalty",  date: "Oct 02, 2024", amount: 150,   type: "out", ref: "PNL20241002" },
];

function formatINR(n) { return "₹" + n.toLocaleString("en-IN"); }

function FeesPanel() {
  const totalFees = FEES_BREAKDOWN.reduce((s, f) => s + f.amount, 0);
  const paidFees  = FEES_BREAKDOWN.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
  const dueFees   = FEES_BREAKDOWN.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const overdue   = FEES_BREAKDOWN.filter((f) => f.status === "overdue").reduce((s, f) => s + f.amount, 0);
  const paidPct   = Math.round((paidFees / totalFees) * 100);
  const [fillWidth, setFillWidth] = useState(0);
  useEffect(() => { const t = setTimeout(() => setFillWidth(paidPct), 200); return () => clearTimeout(t); }, [paidPct]);

  return (
    <div className="fees-section anim-section">
      <div className="fees-hero">
        <div className="fees-hero-top">
          <div>
            <div className="fees-amount-label">Total Fees · Semester 5</div>
            <div className="fees-amount">{formatINR(totalFees)}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="fees-amount-label">Academic Year</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--ink2)", fontFamily: "'Space Grotesk',sans-serif" }}>2024 – 25</div>
          </div>
        </div>
        <div className="fees-progress-wrap">
          <div className="fees-progress-label">
            <span>Paid {formatINR(paidFees)}</span>
            <span style={{ color: "var(--ok)", fontWeight: 700 }}>{paidPct}% cleared</span>
          </div>
          <div className="fees-progress-bar">
            <div className="fees-progress-fill" style={{ width: fillWidth + "%" }} />
          </div>
        </div>
      </div>
      <div className="fees-cards">
        {[
          { cls: "paid",    icon: "✅", value: formatINR(paidFees), label: "Total Paid",    delay: "0.05s" },
          { cls: "due",     icon: "⏳", value: formatINR(dueFees),  label: "Upcoming Due",  delay: "0.10s" },
          { cls: "penalty", icon: "⚠️", value: formatINR(overdue),  label: "Overdue",        delay: "0.15s" },
          { cls: "next",    icon: "📅", value: "Nov 01",             label: "Next Due Date",  delay: "0.20s" },
        ].map((c) => (
          <div key={c.label} className={"fees-card " + c.cls} style={{ animationDelay: c.delay }}>
            <div className="fees-card-icon">{c.icon}</div>
            <div className="fees-card-value">{c.value}</div>
            <div className="fees-card-label">{c.label}</div>
          </div>
        ))}
      </div>
      <div className="fees-breakdown">
        <div className="fees-breakdown-header"><span>🧾</span> Fee Breakdown</div>
        {FEES_BREAKDOWN.map((f, i) => (
          <div key={f.name} className="fees-row" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="fees-row-left">
              <span className="fees-row-name">{f.name}</span>
              <span className="fees-row-desc">{f.desc} · Due {f.due}</span>
            </div>
            <div className="fees-row-right">
              <div className={"fees-status-dot " + f.status} />
              <span className="badge" style={
                f.status === "paid"    ? { background: "var(--ok-bg)", color: "var(--ok)", border: "1px solid rgba(63,185,80,0.2)" } :
                f.status === "overdue" ? { background: "var(--bad-bg)", color: "var(--bad)", border: "1px solid rgba(248,81,73,0.2)" } :
                                         { background: "var(--warn-bg)", color: "var(--warn)", border: "1px solid rgba(210,153,34,0.2)" }
              }>{f.status.charAt(0).toUpperCase() + f.status.slice(1)}</span>
              <span className="fees-row-amount">{formatINR(f.amount)}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="fees-history">
        <div className="fees-breakdown-header"><span>📋</span> Payment History</div>
        {FEES_TRANSACTIONS.map((t, i) => (
          <div key={t.ref} className="fees-txn" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className={"fees-txn-icon " + t.type}>{t.type === "in" ? "💸" : "🔻"}</div>
            <div className="fees-txn-info">
              <div className="fees-txn-name">{t.name}</div>
              <div className="fees-txn-date">{t.date} · Ref: {t.ref}</div>
            </div>
            <div className={"fees-txn-amount " + t.type}>{t.type === "in" ? "+" : "−"}{formatINR(t.amount)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   TRANSPORT PANEL
   ============================================================ */
const TRANSPORT_ROUTES = [
  { id: "R1", name: "Route 1 – Koramangala Express", stops: ["Silk Board", "BTM Layout", "JP Nagar", "Banashankari", "College"], time: "7:20 AM", returnTime: "5:30 PM", driver: "Ramesh K.", phone: "9845012345", bus: "KA-01-AB-1234", seats: 42, filled: 38 },
  { id: "R2", name: "Route 2 – Electronic City Shuttle", stops: ["EC Phase 1", "EC Phase 2", "Bommanahalli", "HSR Layout", "College"], time: "7:00 AM", returnTime: "5:45 PM", driver: "Suresh M.", phone: "9900123456", bus: "KA-01-CD-5678", seats: 36, filled: 31 },
  { id: "R3", name: "Route 3 – Whitefield Link", stops: ["Whitefield", "Marathahalli", "Bellandur", "Sarjapur Road", "College"], time: "6:45 AM", returnTime: "6:00 PM", driver: "Pradeep R.", phone: "9876543210", bus: "KA-01-EF-9012", seats: 40, filled: 25 },
];

const MY_ROUTE = TRANSPORT_ROUTES[0];
const MY_STOP = "JP Nagar";

const TRANSPORT_NOTICES = [
  { id: 1, type: "info",  text: "Route 1 will be delayed by ~15 min on Nov 18 due to road work at Silk Board flyover.", date: "Nov 15, 2024" },
  { id: 2, type: "warn",  text: "Buses will not operate on Nov 22 (College Foundation Day). Plan accordingly.", date: "Nov 14, 2024" },
  { id: 3, type: "ok",    text: "New AC bus added to Route 3 starting Nov 20. Boarding pass QR updated.", date: "Nov 13, 2024" },
];

function TransportPanel() {
  const [expanded, setExpanded] = useState(null);
  const fillPct = Math.round((MY_ROUTE.filled / MY_ROUTE.seats) * 100);
  const [fillW, setFillW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setFillW(fillPct), 300); return () => clearTimeout(t); }, [fillPct]);

  return (
    <div className="transport-section anim-section">
      {/* My bus card */}
      <div className="transport-hero">
        <div className="transport-hero-badge">🚌 My Bus</div>
        <div className="transport-hero-route">{MY_ROUTE.name}</div>
        <div className="transport-hero-stop">📍 Boarding at <strong>{MY_STOP}</strong></div>
        <div className="transport-meta-row">
          <div className="transport-meta-item">
            <span className="transport-meta-label">Departure</span>
            <span className="transport-meta-value">{MY_ROUTE.time}</span>
          </div>
          <div className="transport-meta-item">
            <span className="transport-meta-label">Return</span>
            <span className="transport-meta-value">{MY_ROUTE.returnTime}</span>
          </div>
          <div className="transport-meta-item">
            <span className="transport-meta-label">Driver</span>
            <span className="transport-meta-value">{MY_ROUTE.driver}</span>
          </div>
          <div className="transport-meta-item">
            <span className="transport-meta-label">Bus No.</span>
            <span className="transport-meta-value">{MY_ROUTE.bus}</span>
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <div className="fees-progress-label">
            <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>Seat occupancy</span>
            <span style={{ fontSize: "0.78rem", color: fillPct > 85 ? "var(--bad)" : "var(--ok)", fontWeight: 700 }}>{MY_ROUTE.filled}/{MY_ROUTE.seats} seats</span>
          </div>
          <div className="fees-progress-bar">
            <div className="fees-progress-fill" style={{ width: fillW + "%", background: fillPct > 85 ? "linear-gradient(90deg, var(--bad), #ff9999)" : undefined }} />
          </div>
        </div>
      </div>

      {/* Stops timeline */}
      <div className="module-card" style={{ marginBottom: 18 }}>
        <div className="module-card-header">🗺️ Stop Timeline</div>
        <div className="stops-timeline">
          {MY_ROUTE.stops.map((stop, i) => (
            <div key={stop} className={"stop-item" + (stop === MY_STOP ? " my-stop" : "") + (stop === "College" ? " college-stop" : "")}
              style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="stop-dot" />
              {i < MY_ROUTE.stops.length - 1 && <div className="stop-line" />}
              <div className="stop-label">{stop}</div>
              {stop === MY_STOP && <span className="stop-you-badge">You</span>}
            </div>
          ))}
        </div>
      </div>

      {/* All routes */}
      <div className="module-card" style={{ marginBottom: 18 }}>
        <div className="module-card-header">🚐 All Routes</div>
        {TRANSPORT_ROUTES.map((r, i) => (
          <div key={r.id} className="route-row" style={{ animationDelay: `${i * 0.07}s` }}
            onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
            <div className="route-row-left">
              <div className="route-id-badge">{r.id}</div>
              <div>
                <div className="route-name">{r.name}</div>
                <div className="route-sub">{r.time} departure · {r.stops.length} stops</div>
              </div>
            </div>
            <div className="route-row-right">
              <div className="route-seats">{r.filled}/{r.seats}</div>
              <div className={"route-chevron" + (expanded === r.id ? " open" : "")}>›</div>
            </div>
          </div>
        ))}
      </div>

      {/* Notices */}
      <div className="module-card">
        <div className="module-card-header">📢 Transport Notices</div>
        {TRANSPORT_NOTICES.map((n, i) => (
          <div key={n.id} className={"notif-item " + n.type} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="notif-icon">{n.type === "warn" ? "⚠️" : n.type === "ok" ? "✅" : "ℹ️"}</div>
            <div className="notif-body">
              <div className="notif-text">{n.text}</div>
              <div className="notif-date">{n.date}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   MENTORING PANEL
   ============================================================ */
const MENTOR_SESSIONS = [
  { id: 1, date: "Nov 12, 2024", topic: "Semester plan & subject selection", type: "Academic", notes: "Discussed elective options. Suggested Data Mining for Sem 6.", attended: true },
  { id: 2, date: "Oct 20, 2024", topic: "Assignment submission backlog", type: "Academic", notes: "Reviewed pending assignments. Action plan created.", attended: true },
  { id: 3, date: "Sep 15, 2024", topic: "Career goals & internship prep", type: "Career",   notes: "Resume reviewed. Suggested applying to ISRO & TCS.", attended: true },
  { id: 4, date: "Aug 30, 2024", topic: "Attendance warning discussion",  type: "Alert",    notes: "Attendance was at 71%. Counselled on consequences.", attended: true },
  { id: 5, date: "Nov 20, 2024", topic: "Mid-sem performance review",     type: "Academic", notes: "—",                                                  attended: false, upcoming: true },
];

const MENTOR = {
  name: "Dr. Kavitha Rao",
  dept: "Computer Science & Engineering",
  email: "kavitha.rao@rvce.edu.in",
  phone: "080-6717-8901",
  room: "CS-Faculty-14",
  hours: "Tue & Thu · 2:00 PM – 4:00 PM",
};

function MentoringPanel() {
  const attended = MENTOR_SESSIONS.filter(s => s.attended && !s.upcoming).length;
  const totalRequired = 5;
  const [barW, setBarW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setBarW(Math.round((attended / totalRequired) * 100)), 300); return () => clearTimeout(t); }, []);

  return (
    <div className="mentoring-section anim-section">
      {/* Mentor card */}
      <div className="mentor-hero">
        <div className="mentor-avatar">
          <svg viewBox="0 0 60 60" width="60" height="60">
            <circle cx="30" cy="30" r="30" fill="rgba(88,166,255,0.15)" />
            <circle cx="30" cy="22" r="11" fill="rgba(88,166,255,0.5)" />
            <ellipse cx="30" cy="50" rx="16" ry="12" fill="rgba(88,166,255,0.4)" />
          </svg>
        </div>
        <div className="mentor-info">
          <div className="mentor-name">{MENTOR.name}</div>
          <div className="mentor-dept">{MENTOR.dept}</div>
          <div className="mentor-contact-row">
            <span>📧 {MENTOR.email}</span>
            <span>📞 {MENTOR.phone}</span>
          </div>
          <div className="mentor-contact-row">
            <span>🚪 {MENTOR.room}</span>
            <span>🕐 {MENTOR.hours}</span>
          </div>
        </div>
      </div>

      {/* Session progress */}
      <div className="fees-cards" style={{ marginBottom: 18 }}>
        <div className="fees-card paid" style={{ animationDelay: "0.05s" }}>
          <div className="fees-card-icon">✅</div>
          <div className="fees-card-value">{attended}</div>
          <div className="fees-card-label">Sessions Done</div>
        </div>
        <div className="fees-card next" style={{ animationDelay: "0.10s" }}>
          <div className="fees-card-icon">📅</div>
          <div className="fees-card-value">Nov 20</div>
          <div className="fees-card-label">Next Session</div>
        </div>
        <div className="fees-card due" style={{ animationDelay: "0.15s" }}>
          <div className="fees-card-icon">📋</div>
          <div className="fees-card-value">{totalRequired}</div>
          <div className="fees-card-label">Required</div>
        </div>
        <div className="fees-card" style={{ animationDelay: "0.20s", borderTop: "3px solid var(--purple)" }}>
          <div className="fees-card-icon">🎓</div>
          <div className="fees-card-value" style={{ color: "var(--purple)" }}>{Math.round(barW)}%</div>
          <div className="fees-card-label">Completion</div>
        </div>
      </div>

      <div className="module-card" style={{ marginBottom: 18 }}>
        <div className="module-card-header">📊 Session Progress</div>
        <div style={{ padding: "14px 18px" }}>
          <div className="fees-progress-bar">
            <div className="fees-progress-fill" style={{ width: barW + "%", background: "linear-gradient(90deg, var(--purple), #d2a8ff)" }} />
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: 6 }}>{attended} of {totalRequired} sessions completed this semester</div>
        </div>
      </div>

      {/* Session history */}
      <div className="module-card">
        <div className="module-card-header">📝 Session Log</div>
        {MENTOR_SESSIONS.map((s, i) => (
          <div key={s.id} className={"mentor-session" + (s.upcoming ? " upcoming" : "")} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="mentor-session-header">
              <div className="mentor-session-date">{s.date}</div>
              <span className={"badge " + (s.upcoming ? "b-primary" : s.type === "Alert" ? "b-warn" : s.type === "Career" ? "b-purple" : "b-ok")}>
                {s.upcoming ? "Upcoming" : s.type}
              </span>
            </div>
            <div className="mentor-session-topic">{s.topic}</div>
            {!s.upcoming && <div className="mentor-session-notes">📌 {s.notes}</div>}
            {s.upcoming && <div className="mentor-session-notes upcoming-note">📌 Prepare: mid-semester marks & attendance summary</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   NOTIFICATIONS PANEL
   ============================================================ */
const NOTIFICATIONS = [
  { id: 1,  type: "warn",    icon: "⚠️", title: "Attendance Warning",          body: "Your attendance in Computer Networks has dropped to 68%. Minimum required is 75%.",   time: "2h ago",    read: false, cat: "Attendance" },
  { id: 2,  type: "ok",      icon: "✅", title: "Assignment Graded",            body: "Your DSA Lab submission for 'Binary Search Tree' has been graded. Marks: 18/20.",     time: "5h ago",    read: false, cat: "Academics"  },
  { id: 3,  type: "info",    icon: "📢", title: "College Seminar – AI in 2025", body: "A seminar on Generative AI is scheduled for Nov 22 at Seminar Hall, 11 AM.",          time: "1 day ago",  read: true,  cat: "Event"      },
  { id: 4,  type: "bad",     icon: "💸", title: "Fee Due Reminder",             body: "Sports & Activity fee of ₹1,500 was due on Sep 30, 2024. A penalty may be applied.",   time: "2 days ago", read: true,  cat: "Fees"       },
  { id: 5,  type: "ok",      icon: "🚌", title: "Bus Schedule Update",          body: "Route 1 will be delayed by 15 min on Nov 18 due to road work at Silk Board flyover.", time: "3 days ago", read: true,  cat: "Transport"  },
  { id: 6,  type: "info",    icon: "📅", title: "Exam Schedule Released",       body: "Semester 5 end-semester exam timetable has been released on the college portal.",     time: "4 days ago", read: true,  cat: "Academics"  },
  { id: 7,  type: "ok",      icon: "🏆", title: "Hackathon Result",             body: "Congratulations! Team CodeCrafters placed 2nd in the Inter-College Hackathon 2024.",   time: "5 days ago", read: true,  cat: "Event"      },
  { id: 8,  type: "warn",    icon: "📝", title: "Assignment Deadline",          body: "DBMS mini-project report is due in 48 hours. Submit via the assignments portal.",     time: "6 days ago", read: true,  cat: "Academics"  },
];

const NOTIF_CAT_COLORS = { Attendance: "var(--warn)", Academics: "var(--primary)", Event: "var(--teal)", Fees: "var(--gold)", Transport: "var(--ok)" };

function NotificationsPanel() {
  const [filter, setFilter] = useState("All");
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const cats = ["All", "Academics", "Attendance", "Fees", "Transport", "Event"];
  const unread = notifs.filter(n => !n.read).length;
  const visible = filter === "All" ? notifs : notifs.filter(n => n.cat === filter);

  function markAllRead() { setNotifs(notifs.map(n => ({ ...n, read: true }))); }
  function markRead(id) { setNotifs(notifs.map(n => n.id === id ? { ...n, read: true } : n)); }

  return (
    <div className="notif-section anim-section">
      <div className="notif-header-bar">
        <div className="notif-header-left">
          <span className="notif-count-badge">{unread} unread</span>
        </div>
        {unread > 0 && (
          <button className="btn-ghost" style={{ fontSize: "0.8rem", padding: "5px 12px" }} onClick={markAllRead}>
            ✓ Mark all read
          </button>
        )}
      </div>

      <div className="notif-filters">
        {cats.map(c => (
          <button key={c} className={"notif-filter-btn" + (filter === c ? " active" : "")} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>

      <div className="notif-list">
        {visible.map((n, i) => (
          <div key={n.id} className={"notif-card" + (n.read ? " read" : "")} style={{ animationDelay: `${i * 0.05}s` }}
            onClick={() => markRead(n.id)}>
            <div className="notif-card-icon">{n.icon}</div>
            <div className="notif-card-body">
              <div className="notif-card-title">
                {n.title}
                {!n.read && <span className="notif-unread-dot" />}
              </div>
              <div className="notif-card-text">{n.body}</div>
              <div className="notif-card-meta">
                <span className="notif-card-time">{n.time}</span>
                <span className="notif-cat-tag" style={{ background: (NOTIF_CAT_COLORS[n.cat] || "var(--muted)") + "22", color: NOTIF_CAT_COLORS[n.cat] || "var(--muted)", border: `1px solid ${(NOTIF_CAT_COLORS[n.cat] || "var(--muted)")}44` }}>
                  {n.cat}
                </span>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)", fontSize: "0.9rem" }}>
            🎉 No notifications in this category
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   FEEDBACK PANEL
   ============================================================ */
const FEEDBACK_COURSES = [
  { code: "21CS42", name: "Data Structures", faculty: "Dr. Anand Kumar" },
  { code: "21CS51", name: "Computer Networks", faculty: "Prof. Meera Iyer" },
  { code: "21CS52", name: "DBMS", faculty: "Dr. Ravi Shankar" },
  { code: "21MA41", name: "Discrete Math", faculty: "Prof. Suma Bhat" },
  { code: "21CS44", name: "OOP with Java", faculty: "Dr. Priya Naidu" },
];

const FEEDBACK_QS = [
  "Content coverage & syllabus depth",
  "Teaching clarity & pace",
  "Interaction & student engagement",
  "Assignment quality & feedback",
  "Overall satisfaction",
];

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} className={"star" + (s <= (hovered || value) ? " on" : "")}
          onMouseEnter={() => setHovered(s)} onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}>★</span>
      ))}
      <span className="star-label">{value ? ["", "Poor", "Fair", "Good", "Great", "Excellent"][value] : ""}</span>
    </div>
  );
}

function FeedbackPanel() {
  const [course, setCourse] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState([]);
  const [anim, setAnim] = useState(false);

  function handleSubmit() {
    if (!course || FEEDBACK_QS.some((_, i) => !ratings[i])) return;
    setAnim(true);
    setTimeout(() => {
      setSubmitted([...submitted, course.code]);
      setCourse(null);
      setRatings({});
      setComment("");
      setAnim(false);
    }, 900);
  }

  const avgRating = Object.values(ratings).length
    ? (Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length).toFixed(1)
    : null;

  return (
    <div className="feedback-section anim-section">
      {!course ? (
        <>
          <div className="feedback-intro">
            <div className="feedback-intro-icon">📝</div>
            <div>
              <div className="feedback-intro-title">Course Feedback · Semester 5</div>
              <div className="feedback-intro-sub">Your honest feedback helps improve teaching quality. All responses are anonymous.</div>
            </div>
          </div>
          <div className="feedback-course-list">
            {FEEDBACK_COURSES.map((c, i) => {
              const done = submitted.includes(c.code);
              return (
                <div key={c.code} className={"feedback-course-card" + (done ? " done" : "")}
                  style={{ animationDelay: `${i * 0.07}s` }}
                  onClick={() => !done && setCourse(c)}>
                  <div className="feedback-course-left">
                    <div className="feedback-course-code">{c.code}</div>
                    <div className="feedback-course-name">{c.name}</div>
                    <div className="feedback-course-faculty">👤 {c.faculty}</div>
                  </div>
                  <div className="feedback-course-right">
                    {done
                      ? <span className="badge b-ok">✓ Submitted</span>
                      : <span className="badge b-primary">Give Feedback →</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 12 }}>
            {submitted.length}/{FEEDBACK_COURSES.length} feedbacks submitted
          </div>
        </>
      ) : (
        <div className={"feedback-form" + (anim ? " submitting" : "")}>
          <button className="btn-ghost back" style={{ marginBottom: 16 }} onClick={() => { setCourse(null); setRatings({}); setComment(""); }}>
            ← Back
          </button>
          <div className="feedback-form-title">{course.name}</div>
          <div className="feedback-form-sub">Faculty: {course.faculty}</div>

          {avgRating && (
            <div className="feedback-avg-badge">
              ⭐ Average: {avgRating} / 5.0
            </div>
          )}

          <div className="feedback-questions">
            {FEEDBACK_QS.map((q, i) => (
              <div key={i} className="feedback-q" style={{ animationDelay: `${i * 0.07}s` }}>
                <div className="feedback-q-label">{i + 1}. {q}</div>
                <StarRating value={ratings[i] || 0} onChange={(v) => setRatings({ ...ratings, [i]: v })} />
              </div>
            ))}
          </div>

          <div style={{ margin: "18px 0 8px", fontSize: "0.85rem", fontWeight: 600, color: "var(--ink2)" }}>
            Additional Comments <span style={{ color: "var(--muted)", fontWeight: 400 }}>(optional)</span>
          </div>
          <textarea
            className="feedback-textarea"
            rows={3}
            placeholder="Share any specific suggestions or comments…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <div className="feedback-footer">
            <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
              {FEEDBACK_QS.filter((_, i) => ratings[i]).length}/{FEEDBACK_QS.length} questions answered
            </div>
            <button className="btn-primary"
              disabled={FEEDBACK_QS.some((_, i) => !ratings[i])}
              onClick={handleSubmit}>
              {anim ? "Submitting…" : "Submit Feedback"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ANNOUNCEMENTS PANEL
   ============================================================ */
const ANNOUNCEMENTS = [
  { id: 1, title: "Semester 5 End-Sem Exam Schedule",     cat: "Exam",     date: "Nov 15, 2024", priority: "high",   body: "The end-semester examination for Semester 5 will commence from December 2, 2024. Detailed subject-wise schedules have been uploaded to the exam portal. Hall tickets will be distributed on November 28." },
  { id: 2, title: "College Foundation Day – Nov 22",       cat: "Event",    date: "Nov 14, 2024", priority: "medium", body: "The college will celebrate its 65th Foundation Day on November 22, 2024. All classes are cancelled. Cultural events and alumni talks are planned. Students are encouraged to participate in the cultural competitions." },
  { id: 3, title: "Fee Payment Deadline Extension",        cat: "Fees",     date: "Nov 12, 2024", priority: "high",   body: "The deadline for Exam Fee and Development Fee payment has been extended to November 10, 2024. Students are advised to pay immediately to avoid a late fine of ₹500 per week." },
  { id: 4, title: "Placement Drive – TCS & Infosys",       cat: "Placement",date: "Nov 10, 2024", priority: "high",   body: "TCS and Infosys will be conducting campus placements on November 25 & 26 respectively. Eligible students (CGPA ≥ 6.5, no backlogs) should register on the placement portal before November 18." },
  { id: 5, title: "Anti-Ragging Workshop",                 cat: "Policy",   date: "Nov 08, 2024", priority: "low",    body: "A mandatory anti-ragging awareness workshop will be held on November 19 at 10 AM in the Main Auditorium. Attendance will be marked. All first-year students must attend." },
  { id: 6, title: "Library Book Return Notice",            cat: "Library",  date: "Nov 05, 2024", priority: "medium", body: "All borrowed library books for the first half of Semester 5 must be returned by November 20. A fine of ₹5 per day will be charged for late returns." },
];

const ANN_CAT_COLOR = { Exam: "#f85149", Event: "#39d0d8", Fees: "#f0c060", Placement: "#3fb950", Policy: "#bc8cff", Library: "#58a6ff" };
const ANN_PRIORITY_LABEL = { high: ["🔴", "var(--bad)"], medium: ["🟡", "var(--warn)"], low: ["🟢", "var(--ok)"] };

function AnnouncementsPanel() {
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState("All");
  const cats = ["All", ...Object.keys(ANN_CAT_COLOR)];
  const visible = filter === "All" ? ANNOUNCEMENTS : ANNOUNCEMENTS.filter(a => a.cat === filter);

  return (
    <div className="ann-section anim-section">
      <div className="notif-filters" style={{ marginBottom: 18 }}>
        {cats.map(c => (
          <button key={c} className={"notif-filter-btn" + (filter === c ? " active" : "")} onClick={() => setFilter(c)}
            style={c !== "All" && filter !== c ? { borderColor: ANN_CAT_COLOR[c] + "44" } : {}}>
            {c}
          </button>
        ))}
      </div>
      <div className="ann-list">
        {visible.map((a, i) => {
          const [pIcon, pColor] = ANN_PRIORITY_LABEL[a.priority];
          const open = expanded === a.id;
          return (
            <div key={a.id} className={"ann-card" + (open ? " open" : "")}
              style={{ animationDelay: `${i * 0.06}s`, borderLeft: `3px solid ${ANN_CAT_COLOR[a.cat]}` }}
              onClick={() => setExpanded(open ? null : a.id)}>
              <div className="ann-card-header">
                <div className="ann-card-left">
                  <span className="ann-cat-badge" style={{ background: ANN_CAT_COLOR[a.cat] + "22", color: ANN_CAT_COLOR[a.cat], border: `1px solid ${ANN_CAT_COLOR[a.cat]}44` }}>
                    {a.cat}
                  </span>
                  <span className="ann-priority" style={{ color: pColor }}>{pIcon}</span>
                  <span className="ann-title">{a.title}</span>
                </div>
                <div className="ann-card-right">
                  <span className="ann-date">{a.date}</span>
                  <span className={"ann-chevron" + (open ? " open" : "")}>›</span>
                </div>
              </div>
              {open && (
                <div className="ann-body" style={{ animationDelay: "0s" }}>
                  {a.body}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   ICONS
   ============================================================ */
const I = {
  user:        <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  attendance:  <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 5l1.5 1.5L8 4" /><path d="M4 11l1.5 1.5L8 10" /><path d="M4 17l1.5 1.5L8 16" /></>,
  clipboard:   <><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4V3h6v1" /><path d="M9 10h6M9 14h6M9 18h3" /></>,
  report:      <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /><path d="M9 16l2 2 4-4" /></>,
  timetable:   <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /><circle cx="16" cy="15" r="2.5" /></>,
  calendar:    <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /><path d="M7 13h3v3H7z" /></>,
  megaphone:   <><path d="M4 10v4l9 4V6l-9 4z" /><path d="M13 8a4 4 0 0 1 0 8" /><path d="M6 14v3a2 2 0 0 0 4 0" /></>,
  wallet:      <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /><circle cx="17" cy="14" r="1.3" /></>,
  chat:        <><path d="M4 5h16v11H9l-4 3v-3H4z" /><path d="M8 9h8M8 12h5" /></>,
  bell:        <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  bus:         <><rect x="4" y="4" width="16" height="13" rx="2" /><path d="M4 11h16" /><circle cx="8" cy="19" r="1.5" /><circle cx="16" cy="19" r="1.5" /><path d="M8 7h8" /></>,
  mentoring:   <><circle cx="8" cy="9" r="2.5" /><circle cx="16" cy="9" r="2.5" /><path d="M3 19c0-3 2.5-4.5 5-4.5S13 16 13 19" /><path d="M13 19c0-3 2.5-4.5 5-4.5s3 1.5 3 4.5" /></>,
};

function TileIcon({ name, color }) {
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {I[name]}
    </svg>
  );
}

const TILES = [
  { key: "profile",       label: "My Profile",        color: "#58a6ff", icon: "user" },
  { key: "attendance",    label: "Attendance",        color: "#bc8cff", icon: "attendance" },
  { key: "assignments",   label: "Assessments",       color: "#ff7b72", icon: "clipboard" },
  { key: "report",        label: "Academic Report",   color: "#3fb950", icon: "report" },
  { key: "timetable",     label: "Time Table",        color: "#58a6ff", icon: "timetable" },
  { key: "fees",          label: "Fees",              color: "#f0c060", icon: "wallet" },
  { key: "announce",      label: "Announcements",     color: "#2d7ef7", icon: "megaphone" },
  { key: "feedback",      label: "Feedback",          color: "#4b8ca8", icon: "chat" },
  { key: "notifications", label: "Notifications",     color: "#8b949e", icon: "bell" },
  { key: "transport",     label: "Transport",         color: "#d6a400", icon: "bus" },
  { key: "mentoring",     label: "Mentoring",         color: "#0f9d8f", icon: "mentoring" },
  { key: "calendar",      label: "Academic Calendar", color: "#39d0d8", icon: "calendar" },
];

/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [view, setView]     = useState([]);
  const [below, setBelow]   = useState([]);
  const [pending, setPending] = useState([]);

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => setStats(r.data));
    api.get("/dashboard/view").then((r) => setView(r.data));
    api.get("/attendance/below75").then((r) => setBelow(r.data));
    api.get("/assignments/pending").then((r) => setPending(r.data));
  }, []);

  return (
    <>
      <h2>Admin Dashboard</h2>
      <div className="cards">
        <StatCard label="Students"       value={stats?.total_students} />
        <StatCard label="Courses"        value={stats?.total_courses} />
        <StatCard label="Assignments"    value={stats?.total_assignments} />
        <StatCard label="Avg Attendance" value={stats ? stats.avg_attendance + "%" : "—"} />
        <StatCard label="Below 75%"      value={stats?.students_short_of_attendance} tone="warn" />
        <StatCard label="Pending Subs."  value={stats?.total_pending_submissions}    tone="warn" />
      </div>
      <h3>Student Dashboard View</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>USN</th><th>Name</th><th>Branch</th><th>Sem</th><th>Attendance %</th><th>Submitted</th><th>Pending</th></tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.student_id}>
                <td>{r.usn}</td><td>{r.student_name}</td><td>{r.branch}</td><td>{r.semester}</td>
                <td><Pct v={r.attendance_percentage} /></td>
                <td>{r.submitted_count}</td><td>{r.pending_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="two-col">
        <div>
          <h3>Attendance Below 75%</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>USN</th><th>Name</th><th>Attendance %</th></tr></thead>
              <tbody>
                {below.length === 0 && <tr><td colSpan="3" className="muted">None 🎉</td></tr>}
                {below.map((r) => (
                  <tr key={r.usn}><td>{r.usn}</td><td>{r.student_name}</td><td><Pct v={r.attendance_percentage} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3>Pending Assignments</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>USN</th><th>Assignment</th><th>Course</th><th>Due</th></tr></thead>
              <tbody>
                {pending.map((r, i) => (
                  <tr key={i}><td>{r.usn}</td><td>{r.pending_assignment}</td><td>{r.course_name}</td><td>{r.due_date}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

/* ============================================================
   STUDENT DASHBOARD
   ============================================================ */
function StudentDashboard({ studentId }) {
  const [report, setReport]   = useState(null);
  const [profile, setProfile] = useState(null);
  const [att, setAtt]         = useState([]);
  const [asg, setAsg]         = useState([]);
  const [active, setActive]   = useState(null);

  useEffect(() => {
    if (!studentId) return;
    api.get(`/students/${studentId}/report`).then((r) => setReport(r.data));
    api.get(`/students/${studentId}`).then((r) => setProfile(r.data)).catch(() => {});
    api.get(`/attendance/student/${studentId}`).then((r) => setAtt(r.data));
    api.get(`/assignments/student/${studentId}`).then((r) => setAsg(r.data));
  }, [studentId]);

  if (!report) return <p className="muted" style={{ padding: "24px 0" }}>Loading your dashboard…</p>;

  const tile = TILES.find((t) => t.key === active);

  return (
    <>
      <div className="stu-header">
        {headItem("Branch",     report.branch)}
        {headItem("Semester",   report.semester)}
        {headItem("USN",        report.usn)}
        {headItem("Attendance", report.attendance_percentage + "%")}
        {headItem("Status",     report.eligibility)}
      </div>

      {!active && (
        <>
          <p className="muted welcome">
            Welcome back, <strong>{report.student_name}</strong> 👋
          </p>
          <div className="tile-grid">
            {TILES.map((tl) => (
              <button key={tl.key} className="tile" onClick={() => setActive(tl.key)}>
                <span className="tile-icon">
                  <TileIcon name={tl.icon} color={tl.color} />
                </span>
                <span className="tile-label">{tl.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {active && (
        <div className="detail">
          <button className="btn-ghost back" onClick={() => setActive(null)}>← Back</button>
          <h2 className="detail-title">{tile?.label}</h2>

          {active === "profile"       && <ProfilePanel p={profile} report={report} />}
          {active === "attendance"    && <AttendancePanel report={report} att={att} />}
          {active === "assignments"   && <AssignmentsPanel asg={asg} />}
          {active === "report"        && <ReportPanel report={report} />}
          {active === "timetable"     && <TimetablePanel />}
          {active === "fees"          && <FeesPanel />}
          {active === "transport"     && <TransportPanel />}
          {active === "mentoring"     && <MentoringPanel />}
          {active === "notifications" && <NotificationsPanel />}
          {active === "feedback"      && <FeedbackPanel />}
          {active === "announce"      && <AnnouncementsPanel />}
          {active === "calendar"      && <CalendarPanel />}
        </div>
      )}
    </>
  );
}

/* ============================================================
   ACADEMIC CALENDAR
   ============================================================ */
const CALENDAR_EVENTS = [
  { date: "Nov 18–22", label: "Unit Test 2", type: "exam" },
  { date: "Nov 22",    label: "Foundation Day (Holiday)", type: "holiday" },
  { date: "Dec 02",    label: "End-Sem Exams Begin", type: "exam" },
  { date: "Dec 20",    label: "Semester 5 Ends", type: "milestone" },
  { date: "Dec 21",    label: "Winter Break Starts", type: "holiday" },
  { date: "Jan 06",    label: "Semester 6 Begins", type: "milestone" },
  { date: "Jan 15",    label: "Makara Sankranti (Holiday)", type: "holiday" },
  { date: "Jan 26",    label: "Republic Day (Holiday)", type: "holiday" },
];
const CAL_TYPE_COLOR = { exam: "var(--bad)", holiday: "var(--ok)", milestone: "var(--primary)" };

function CalendarPanel() {
  return (
    <div className="anim-section">
      <div className="module-card">
        <div className="module-card-header">📅 Upcoming Academic Events</div>
        {CALENDAR_EVENTS.map((e, i) => (
          <div key={i} className="cal-event-row" style={{ animationDelay: `${i * 0.07}s`, borderLeft: `3px solid ${CAL_TYPE_COLOR[e.type]}` }}>
            <div className="cal-event-date">{e.date}</div>
            <div className="cal-event-label">{e.label}</div>
            <span className="badge" style={{ background: CAL_TYPE_COLOR[e.type] + "22", color: CAL_TYPE_COLOR[e.type], border: `1px solid ${CAL_TYPE_COLOR[e.type]}44`, fontSize: "0.7rem" }}>
              {e.type.charAt(0).toUpperCase() + e.type.slice(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function headItem(label, value) {
  return (
    <div className="hi">
      <div className="hi-label">{label}</div>
      <div className="hi-value">{value ?? "—"}</div>
    </div>
  );
}

function ProfilePanel({ p, report }) {
  const rows = [
    ["Name", report.student_name], ["USN", report.usn], ["Branch", report.branch],
    ["Semester", report.semester], ["Email", p?.email], ["Phone", p?.phone],
    ["Gender", p?.gender], ["Date of Birth", p?.dob],
  ];
  return (
    <div className="table-wrap" style={{ maxWidth: 520 }}>
      <table>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><th style={{ width: 160 }}>{k}</th><td>{v ?? "—"}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AttendancePanel({ report, att }) {
  return (
    <>
      <div className="cards">
        <StatCard label="Attendance"    value={report.attendance_percentage + "%"} tone={report.attendance_percentage < 75 ? "warn" : "ok"} />
        <StatCard label="Classes Logged" value={att.length} />
        <StatCard label="Present"       value={att.filter((a) => a.status === "Present").length} tone="ok" />
        <StatCard label="Absent"        value={att.filter((a) => a.status === "Absent").length}  tone="warn" />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
          <tbody>
            {att.map((a) => (
              <tr key={a.attendance_id}>
                <td>{a.attendance_date}</td>
                <td>{a.course_code} — {a.course_name}</td>
                <td><span className={"badge " + (a.status === "Present" ? "b-ok" : "b-warn")}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function AssignmentsPanel({ asg }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Title</th><th>Course</th><th>Due</th><th>Status</th><th>Marks</th></tr></thead>
        <tbody>
          {asg.map((a) => (
            <tr key={a.assignment_id}>
              <td>{a.title}</td><td>{a.course_name}</td><td>{a.due_date}</td>
              <td><span className={"badge " + (a.status === "Submitted" ? "b-ok" : "b-warn")}>{a.status}</span></td>
              <td>{a.marks_obtained ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReportPanel({ report }) {
  return (
    <div className="cards">
      <StatCard label="Attendance"  value={report.attendance_percentage + "%"} tone={report.attendance_percentage < 75 ? "warn" : "ok"} />
      <StatCard label="Submitted"   value={report.assignments_submitted} tone="ok" />
      <StatCard label="Pending"     value={report.assignments_pending}   tone="warn" />
      <StatCard label="Eligibility" value={report.eligibility} tone={report.eligibility === "Eligible" ? "ok" : "warn"} />
    </div>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <div className={"stat-card " + (tone || "")}>
      <div className="stat-value">{value ?? "—"}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function Pct({ v }) {
  const n = Number(v);
  return <span className={n < 75 ? "pct-bad" : "pct-good"}>{v}%</span>;
}

export default function Dashboard() {
  const { auth } = useAuth();
  return auth.role === "Admin"
    ? <AdminDashboard />
    : <StudentDashboard studentId={auth.student_id} />;
}
