import os
import sys

# Add current directory to path so we can import modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import engine, Base, SessionLocal
import models
import auth

print("Dropping all tables...")
Base.metadata.drop_all(bind=engine)

print("Creating all tables...")
Base.metadata.create_all(bind=engine)

print("Seeding admin account...")
db = SessionLocal()
try:
    hashed_password = auth.get_password_hash('Oracle123')
    admin = models.User(
        username='admin',
        email='admin@dashboard.local',
        password_hash=hashed_password,
        role='admin'
    )
    db.add(admin)
    db.commit()
    print('[✓] Admin account seeded with BCRYPT (admin / Oracle123)')
finally:
    db.close()
