import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'hummingbird-dashboard-secret-key-2026')
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL',
        'postgresql://postgres:Oracle123@localhost:5432/dashboard_db'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
