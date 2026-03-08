# 🔐 Role-Based Dashboard Web Application

A full-stack Python Flask web application with PostgreSQL backend, featuring authenticated dashboards with interactive data visualizations and sound notifications.

![Login Page](https://img.shields.io/badge/Flask-3.x-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-green) ![Chart.js](https://img.shields.io/badge/Chart.js-4.x-orange)

## ✨ Features

- **Authentication** — Sign up, Log in, Log out with secure password hashing
- **Role-Based Access** — User and Admin dashboards with different capabilities
- **Interactive Charts** — 4 Chart.js visualizations (line, doughnut, bar, radar)
- **Sound Notifications** — Hummingbird chirp on dashboard load (toggleable)
- **Admin Panel** — User management table + system statistics
- **Premium UI** — Dark glassmorphism design with gradient animations

## 🛠 Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Python Flask 3.x |
| ORM | Flask-SQLAlchemy |
| Auth | Flask-Login + Werkzeug |
| Database | PostgreSQL |
| Charts | Chart.js 4.x (CDN) |
| Frontend | Jinja2 + Vanilla CSS |
| Sound | HTML5 Audio API |

## 🚀 Quick Start

### Prerequisites
- Python 3.x (with pip)
- PostgreSQL running on `localhost:5432`

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/PBCTM/dashboard-app.git
cd dashboard-app

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create the PostgreSQL database
psql -U postgres -c "CREATE DATABASE dashboard_db;"

# 4. Run the application
python app.py
```

Open **http://localhost:5000** in your browser.

### Default Admin Account
- **Username:** `admin`
- **Password:** `Oracle123`

> The admin account and database tables are created automatically on first run.

## 📁 Project Structure

```
dashboard-app/
├── app.py               # Flask app (routes, auth, API)
├── config.py            # DB URI, secret key
├── models.py            # User model (SQLAlchemy)
├── generate_sound.py    # Hummingbird chirp generator
├── requirements.txt     # Python dependencies
├── static/
│   ├── css/style.css    # Dark glassmorphism CSS
│   ├── js/dashboard.js  # Chart.js + animated counters + sound
│   └── audio/hummingbird.mp3
├── templates/
│   ├── base.html
│   ├── login.html
│   ├── signup.html
│   ├── user_dashboard.html
│   └── admin_dashboard.html
└── docs/
    ├── implementation_plan.md  # Architecture, HLD, LLD, schema
    └── walkthrough.md          # Test results and screenshots
```

## 📖 Documentation

- [Implementation Plan](docs/implementation_plan.md) — Architecture, HLD, LLD, database schema, auth flow
- [Walkthrough](docs/walkthrough.md) — Test results and verification

## 🔑 Authentication Flow

1. New users **Sign Up** → assigned `user` role by default
2. **Log In** → redirected to role-based dashboard
3. **Users** see the User Dashboard with analytics charts
4. **Admins** see the Admin Dashboard with user management + system stats
5. **Log Out** → session cleared, redirect to login

## 📊 Dashboard Views

### User Dashboard
- 4 KPI stat cards with animated counters
- Revenue line chart with gradient fill
- Sales category doughnut chart
- User growth bar chart
- Weekly performance radar chart

### Admin Dashboard
- System statistics (uptime, memory, CPU, response time)
- User management table (all registered users)
- All charts from user dashboard
- Admin-specific badges and controls

## ⚙️ Configuration

Edit `config.py` to change database connection:

```python
SQLALCHEMY_DATABASE_URI = 'postgresql://postgres:Oracle123@localhost:5432/dashboard_db'
```

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
