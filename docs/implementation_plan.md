# Role-Based Dashboard Web Application — Implementation Plan

## Overview

Build a full-stack web application using **Python Flask** that provides authenticated dashboards with data visualizations and sound notifications. Users sign up and log in, receiving role-based views (User vs Admin). A predefined admin account (`admin` / `Oracle123`) is seeded on first run.

---

## Recommended Architecture

```mermaid
graph TB
    subgraph Client["Browser (Frontend)"]
        HTML["Jinja2 Templates + CSS"]
        JS["Chart.js + Vanilla JS"]
        SND["Hummingbird Audio"]
    end
    subgraph Server["Flask Backend"]
        AUTH["Auth Routes<br/>/signup, /login, /logout"]
        DASH["Dashboard Routes<br/>/dashboard"]
        API["API Routes<br/>/api/data"]
    end
    subgraph DB["PostgreSQL"]
        USERS["users table"]
    end
    HTML --> AUTH
    JS --> API
    AUTH --> USERS
    DASH --> USERS
    API --> USERS
```

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Backend Framework | **Flask 3.x** | Lightweight, easy to learn, perfect for small-to-medium apps |
| ORM | **Flask-SQLAlchemy** | Pythonic ORM, auto-schema creation |
| Auth | **Flask-Login + Werkzeug** | Session-based auth with password hashing |
| Database | **PostgreSQL 5432** | Already installed, production-grade |
| Frontend Templates | **Jinja2** | Built into Flask, no separate frontend build step |
| Charts | **Chart.js 4.x (CDN)** | Beautiful, interactive charts, zero build config |
| Styling | **Vanilla CSS** | Full control, premium glassmorphism aesthetic |
| Sound | **HTML5 Audio API** | Native browser support, no dependencies |

---

## Python Framework Selection

| Criteria | Flask ✅ | Django | FastAPI | Spring Boot (Java) |
|----------|---------|--------|---------|---------------------|
| Learning curve | Low | Medium | Medium | High |
| Full-stack (templates + API) | ✅ Built-in Jinja2 | ✅ Built-in | ❌ API-only | ❌ Needs Thymeleaf |
| Auth support | Flask-Login | Built-in | Manual | Spring Security |
| DB auto-migration | Flask-SQLAlchemy | Django ORM | SQLAlchemy | JPA/Hibernate |
| Suitable for this scope | ✅ Ideal | Overkill | Needs SPA frontend | Overkill |

**Recommendation: Flask** — It provides server-rendered templates (no separate SPA build), simple auth via Flask-Login, and SQLAlchemy for PostgreSQL. It's the best fit for a Python full-stack app of this scope.

---

## Database Schema

```mermaid
erDiagram
    USERS {
        int id PK
        string username UK "unique, not null"
        string email UK "unique, not null"
        string password_hash "not null"
        string role "default: user"
        datetime created_at "auto"
    }
```

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(256) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

> [!NOTE]
> The schema is auto-created by SQLAlchemy's `db.create_all()` on first run. The admin account is seeded automatically if it doesn't exist.

---

## Authentication Flow

```mermaid
sequenceDiagram
    actor U as User
    participant F as Flask App
    participant DB as PostgreSQL

    U->>F: GET /signup
    F-->>U: Signup form
    U->>F: POST /signup (username, email, password)
    F->>DB: INSERT user (role='user')
    F-->>U: Redirect → /login

    U->>F: GET /login
    F-->>U: Login form
    U->>F: POST /login (username, password)
    F->>DB: SELECT user WHERE username=?
    F->>F: Verify password hash
    alt Valid credentials
        F-->>U: Set session, redirect → /dashboard
    else Invalid
        F-->>U: Error message
    end

    U->>F: GET /dashboard
    F->>F: Check role
    alt role == 'admin'
        F-->>U: Admin Dashboard + 🔊 hummingbird sound
    else role == 'user'
        F-->>U: User Dashboard + 🔊 hummingbird sound
    end

    U->>F: GET /logout
    F->>F: Clear session
    F-->>U: Redirect → /login
```

---

## Folder Structure

```
C:\Users\Prabal\.gemini\antigravity\scratch\dashboard-app\
├── app.py                    # Flask app entry point
├── config.py                 # Configuration (DB URI, secret key)
├── models.py                 # SQLAlchemy User model
├── requirements.txt          # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css         # Premium glassmorphism CSS
│   ├── js/
│   │   └── dashboard.js      # Chart rendering + sound logic
│   └── audio/
│       └── hummingbird.mp3   # Generated hummingbird sound
└── templates/
    ├── base.html             # Base layout template
    ├── login.html            # Login page
    ├── signup.html           # Signup page
    ├── user_dashboard.html   # User dashboard view
    └── admin_dashboard.html  # Admin dashboard view
```

---

## Proposed Changes

### Backend Core

#### [NEW] [app.py](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/app.py)
- Flask application factory with route definitions
- Routes: `/`, `/signup`, `/login`, `/logout`, `/dashboard`, `/api/chart-data`
- Auto-seeds admin account on startup
- Role-based dashboard routing

#### [NEW] [config.py](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/config.py)
- PostgreSQL connection string: `postgresql://postgres:Oracle123@localhost:5432/dashboard_db`
- Secret key, session config

#### [NEW] [models.py](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/models.py)
- `User` model with id, username, email, password_hash, role, created_at
- Flask-Login `UserMixin` integration

#### [NEW] [requirements.txt](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/requirements.txt)
- Flask, Flask-SQLAlchemy, Flask-Login, psycopg2-binary, Werkzeug

---

### Frontend — Templates

#### [NEW] [base.html](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/templates/base.html)
- Shared layout with navigation, dark glassmorphism theme, Google Fonts (Inter)

#### [NEW] [login.html](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/templates/login.html)
- Login form with animated gradient background

#### [NEW] [signup.html](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/templates/signup.html)
- Sign-up form with password confirmation

#### [NEW] [user_dashboard.html](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/templates/user_dashboard.html)
- Charts: revenue line chart, category doughnut, monthly bar chart
- Stats cards with KPIs
- Triggers hummingbird sound on load

#### [NEW] [admin_dashboard.html](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/templates/admin_dashboard.html)
- All user dashboard features PLUS admin controls:
  - User management table (view registered users)
  - System statistics panel
  - Additional analytics charts

---

### Frontend — Static Assets

#### [NEW] [style.css](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/static/css/style.css)
- Dark glassmorphism design system
- Animated gradient backgrounds, card hover effects, micro-animations
- Responsive grid layout

#### [NEW] [dashboard.js](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/static/js/dashboard.js)
- Chart.js initialization with gradient fills
- Hummingbird sound playback on dashboard load
- Animated counter for stat cards

#### [NEW] [hummingbird.mp3](file:///C:/Users/Prabal/.gemini/antigravity/scratch/dashboard-app/static/audio/hummingbird.mp3)
- Will be generated programmatically using Python `wave` module (a short chirp-like tone)

---

## High-Level Design (HLD)

```mermaid
graph LR
    subgraph Presentation["Presentation Layer"]
        T["Jinja2 Templates"]
        CSS["CSS + Chart.js"]
    end
    subgraph Application["Application Layer"]
        FL["Flask Routes"]
        AUTH["Auth Module<br/>Flask-Login"]
        BL["Business Logic"]
    end
    subgraph Data["Data Layer"]
        ORM["SQLAlchemy ORM"]
        PG["PostgreSQL"]
    end
    T --> FL
    CSS --> T
    FL --> AUTH
    FL --> BL
    AUTH --> ORM
    BL --> ORM
    ORM --> PG
```

**Key Design Decisions:**
1. **Monolithic architecture** — single Flask process serves HTML and API endpoints. Appropriate for this scale.
2. **Server-side rendering** — Jinja2 templates avoid the complexity of a separate SPA build.
3. **Session-based auth** — Flask-Login manages server-side sessions. Simpler than JWT for a template-rendered app.
4. **Auto-migration** — `db.create_all()` creates tables on startup. No manual SQL needed.

---

## Low-Level Design (LLD)

### Authentication Module
| Function | Description |
|----------|-------------|
| `signup()` | Validates form, hashes password via `generate_password_hash()`, inserts user with `role='user'` |
| `login()` | Looks up user by username, verifies via `check_password_hash()`, calls `login_user()` |
| `logout()` | Calls `logout_user()`, redirects to login |
| `load_user(id)` | Flask-Login callback, queries `User.query.get(id)` |

### Dashboard Module
| Function | Description |
|----------|-------------|
| `dashboard()` | Checks `current_user.role`, renders `admin_dashboard.html` or `user_dashboard.html` |
| `get_chart_data()` | Returns JSON with dummy sales/analytics data for Chart.js |
| `get_users()` | Admin-only API: returns list of registered users |

### Sound Notification
- An `<audio>` element with `hummingbird.mp3` is embedded in dashboard templates
- JavaScript plays the sound on `DOMContentLoaded` (with user-interaction gate for autoplay policy)

---

## Verification Plan

### Automated Tests (via Browser)
1. **Open app** at `http://localhost:5000` — verify login page renders
2. **Sign up** a new user — verify redirect to login, flash message
3. **Log in** as the new user — verify User Dashboard renders with charts
4. **Log out** — verify redirect to login
5. **Log in as admin** (`admin` / `Oracle123`) — verify Admin Dashboard renders with user management table
6. **Check sound** — verify hummingbird audio element is present and plays

### Manual Verification
- The user can manually test by navigating to `http://localhost:5000` after running `python app.py`
- Verify audio plays (may need to click a "Play Sound" button due to browser autoplay policies)
