from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from database import engine, Base, SessionLocal
from routers import auth_router, dashboard_router, pages_router
import models
import auth

# Create database tables
Base.metadata.create_all(bind=engine)

def seed_admin():
    db = SessionLocal()
    try:
        admin = db.query(models.User).filter(models.User.username == 'admin').first()
        if not admin:
            hashed_password = auth.get_password_hash('Oracle123')
            admin = models.User(
                username='admin',
                email='admin@dashboard.local',
                password_hash=hashed_password,
                role='admin'
            )
            db.add(admin)
            db.commit()
            print('[✓] Admin account seeded (admin / Oracle123)')
        else:
            print('[i] Admin account already exists')
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    seed_admin()
    yield
    # Shutdown

app = FastAPI(title="Role-Based Dashboard API", lifespan=lifespan)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth_router.router)
app.include_router(dashboard_router.router)
app.include_router(pages_router.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
