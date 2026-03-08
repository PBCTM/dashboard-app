# Walkthrough — Role-Based Dashboard Web Application

## What Was Built

A full-stack Python Flask web application with PostgreSQL backend, featuring:
- **Authentication** — Sign up, Log in, Log out with session management
- **Role-based dashboards** — User and Admin views with different capabilities
- **Interactive visualizations** — 4 Chart.js charts (line, doughnut, bar, radar)
- **Sound notifications** — Hummingbird chirp on dashboard load
- **Premium dark UI** — Glassmorphism design with gradients and micro-animations

---

## Application Screenshots

````carousel
![Login page with glassmorphism dark design and gradient button](C:\Users\Prabal\.gemini\antigravity\brain\79c048fc-037e-47b7-9aa0-fc71637248e4\login_page_1772962271455.png)
<!-- slide -->
![User dashboard showing 4 stat cards, revenue chart, doughnut chart, bar chart, and radar chart](C:\Users\Prabal\.gemini\antigravity\brain\79c048fc-037e-47b7-9aa0-fc71637248e4\user_dashboard_1772962378229.png)
<!-- slide -->
![Admin dashboard with system stats, user management table, and analytics charts](C:\Users\Prabal\.gemini\antigravity\brain\79c048fc-037e-47b7-9aa0-fc71637248e4\admin_dashboard_1772962411267.png)
````

## Full Test Recording

![Full app test — signup, login, user dashboard, admin dashboard](C:\Users\Prabal\.gemini\antigravity\brain\79c048fc-037e-47b7-9aa0-fc71637248e4\full_app_test_1772962229712.webp)

---

## Project Structure

```
dashboard-app/
├── app.py               ← Flask app (routes, auth, API)
├── config.py            ← DB URI, secret key
├── models.py            ← User model (SQLAlchemy)
├── generate_sound.py    ← Hummingbird chirp generator
├── requirements.txt     ← Python dependencies
├── static/
│   ├── css/style.css    ← Dark glassmorphism CSS
│   ├── js/dashboard.js  ← Chart.js + counters + sound
│   └── audio/hummingbird.mp3
└── templates/
    ├── base.html, login.html, signup.html
    ├── user_dashboard.html
    └── admin_dashboard.html
```

---

## How to Run

```bash
cd C:\Users\Prabal\.gemini\antigravity\scratch\dashboard-app
C:\Users\Prabal\anaconda3\python.exe app.py
# → Open http://localhost:5000
```

**Predefined Admin:** `admin` / `Oracle123`

---

## What Was Tested

| Test | Result |
|------|--------|
| Login page renders | ✅ |
| User signup → redirect to login | ✅ |
| User login → User Dashboard | ✅ |
| Stat cards with animated counters | ✅ |
| Revenue line chart, doughnut, bar, radar | ✅ |
| Log out → redirect to login | ✅ |
| Admin login → Admin Dashboard | ✅ |
| User management table (shows all users) | ✅ |
| System stats (uptime, memory, response time) | ✅ |
| Sound toggle button present | ✅ |
| PostgreSQL auto-schema creation | ✅ |
| Admin auto-seeding | ✅ |

---

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Backend | Python Flask 3.x |
| ORM | Flask-SQLAlchemy |
| Auth | Flask-Login + Werkzeug |
| Database | PostgreSQL (port 5432) |
| Charts | Chart.js 4.x (CDN) |
| Frontend | Jinja2 + vanilla CSS |
| Sound | HTML5 Audio API |
