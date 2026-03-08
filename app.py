from flask import Flask, render_template, redirect, url_for, flash, request, jsonify
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config
from models import db, User
import json
from datetime import datetime, timezone

app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
login_manager.login_message_category = 'info'


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


def seed_admin():
    """Create the predefined admin account if it doesn't exist."""
    admin = User.query.filter_by(username='admin').first()
    if not admin:
        admin = User(
            username='admin',
            email='admin@dashboard.local',
            password_hash=generate_password_hash('Oracle123'),
            role='admin'
        )
        db.session.add(admin)
        db.session.commit()
        print('[✓] Admin account seeded (admin / Oracle123)')
    else:
        print('[i] Admin account already exists')


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))


@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '')
        confirm_password = request.form.get('confirm_password', '')

        # Validation
        if not username or not email or not password:
            flash('All fields are required.', 'error')
            return redirect(url_for('signup'))

        if password != confirm_password:
            flash('Passwords do not match.', 'error')
            return redirect(url_for('signup'))

        if len(password) < 6:
            flash('Password must be at least 6 characters.', 'error')
            return redirect(url_for('signup'))

        if User.query.filter_by(username=username).first():
            flash('Username already exists.', 'error')
            return redirect(url_for('signup'))

        if User.query.filter_by(email=email).first():
            flash('Email already registered.', 'error')
            return redirect(url_for('signup'))

        # Create user
        new_user = User(
            username=username,
            email=email,
            password_hash=generate_password_hash(password),
            role='user'
        )
        db.session.add(new_user)
        db.session.commit()

        flash('Account created successfully! Please log in.', 'success')
        return redirect(url_for('login'))

    return render_template('signup.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))

    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '')

        user = User.query.filter_by(username=username).first()

        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            flash(f'Welcome back, {user.username}!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid username or password.', 'error')
            return redirect(url_for('login'))

    return render_template('login.html')


@app.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('login'))


@app.route('/dashboard')
@login_required
def dashboard():
    if current_user.is_admin():
        users = User.query.order_by(User.created_at.desc()).all()
        return render_template('admin_dashboard.html', users=users)
    else:
        return render_template('user_dashboard.html')


# ─── API Routes ───────────────────────────────────────────────────────────────

@app.route('/api/chart-data')
@login_required
def chart_data():
    """Return dummy dashboard data for charts."""
    data = {
        'revenue': {
            'labels': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'values': [12500, 19200, 15800, 24100, 22300, 28900,
                       31200, 29400, 35600, 33100, 38700, 42000]
        },
        'categories': {
            'labels': ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books'],
            'values': [35, 25, 20, 12, 8]
        },
        'monthly_users': {
            'labels': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'values': [1200, 1900, 2400, 2800, 3200, 3600,
                       4100, 4500, 5200, 5800, 6300, 7100]
        },
        'performance': {
            'labels': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            'values': [85, 72, 90, 88, 76, 95, 82]
        },
        'stats': {
            'total_revenue': '$342,900',
            'total_users': '7,100',
            'conversion_rate': '3.2%',
            'active_sessions': '1,847'
        }
    }
    return jsonify(data)


@app.route('/api/admin/stats')
@login_required
def admin_stats():
    """Admin-only: return system statistics."""
    if not current_user.is_admin():
        return jsonify({'error': 'Unauthorized'}), 403

    total_users = User.query.count()
    admin_count = User.query.filter_by(role='admin').count()
    user_count = User.query.filter_by(role='user').count()

    return jsonify({
        'total_users': total_users,
        'admin_count': admin_count,
        'user_count': user_count,
        'system': {
            'server_uptime': '99.97%',
            'avg_response_time': '142ms',
            'db_connections': 24,
            'memory_usage': '67%',
            'cpu_usage': '23%',
            'disk_usage': '41%'
        }
    })


# ─── App Entry Point ─────────────────────────────────────────────────────────

with app.app_context():
    db.create_all()
    seed_admin()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
