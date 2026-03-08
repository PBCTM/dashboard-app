from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import auth
import schemas
import models
from database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/chart-data")
def get_chart_data(current_user: models.User = Depends(auth.get_current_user)):
    """Return dummy dashboard data for charts."""
    return {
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

@router.get("/admin/stats")
def get_admin_stats(current_user: models.User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    """Admin-only: return system statistics."""
    total_users = db.query(models.User).count()
    admin_count = db.query(models.User).filter(models.User.role == 'admin').count()
    user_count = db.query(models.User).filter(models.User.role == 'user').count()

    return {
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
    }

@router.get("/admin/users", response_model=List[schemas.UserResponse])
def get_admin_users(current_user: models.User = Depends(auth.get_current_admin), db: Session = Depends(get_db)):
    """Admin-only: return all users."""
    return db.query(models.User).order_by(models.User.created_at.desc()).all()
