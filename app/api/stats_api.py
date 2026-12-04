from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config.db_config import get_db
from app.dependencies.auth import get_current_user
from app.inference import get_inference_engine
from app.inference.base import GARBAGE_CATEGORIES
from app.models.device import Device
from app.models.feedback import Feedback
from app.models.item import Task
from app.models.model import Model
from app.models.user import User

router = APIRouter(prefix="/api/stats", tags=["stats"], dependencies=[Depends(get_current_user)])


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    avg_conf = db.query(func.avg(Task.confidence)).filter(Task.confidence.isnot(None)).scalar()
    total_devices = db.query(Device).count()
    online = db.query(Device).filter(Device.status == "online").count()

    activities = []
    for t in db.query(Task).order_by(Task.id.desc()).limit(5).all():
        activities.append({
            "type": "task", "title": "检测任务完成" if t.status == "done" else "检测任务",
            "desc": f"任务 #{t.id}：{t.label or '-'}（{t.category or '-'}）",
            "time": t.created_at.isoformat() if t.created_at else None,
        })
    for f in db.query(Feedback).order_by(Feedback.id.desc()).limit(3).all():
        activities.append({
            "type": "feedback", "title": "收到纠错反馈",
            "desc": f"任务 #{f.task_id} 被标注为 {f.label}",
            "time": f.created_at.isoformat() if f.created_at else None,
        })
    activities.sort(key=lambda a: a["time"] or "", reverse=True)

    return {
        "total_users": db.query(User).count(),
        "total_tasks": db.query(Task).count(),
        "today_tasks": db.query(Task).filter(Task.created_at >= today).count(),
        "avg_confidence": round(float(avg_conf), 4) if avg_conf else 0,
        "total_devices": total_devices,
        "online_devices": online,
        "offline_devices": total_devices - online,
        "inference_engine": get_inference_engine().health(),
        "recent_activities": activities[:5],
    }


@router.get("/distribution")
def distribution(db: Session = Depends(get_db)):
    rows = dict(db.query(Task.category, func.count(Task.id)).filter(Task.category.isnot(None)).group_by(Task.category).all())
    total = sum(rows.values())
    return [
        {"category": c, "count": rows.get(c, 0), "percent": round(rows.get(c, 0) * 100 / total, 1) if total else 0}
        for c in GARBAGE_CATEGORIES
    ]


@router.get("/trend")
def trend(db: Session = Depends(get_db)):
    start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=6)
    tasks = db.query(Task.created_at).filter(Task.created_at >= start).all()
    counts = {}
    for (created,) in tasks:
        key = created.strftime("%Y-%m-%d")
        counts[key] = counts.get(key, 0) + 1
    days = [(start + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(7)]
    return [{"date": d, "count": counts.get(d, 0)} for d in days]


@router.get("/models")
def models(db: Session = Depends(get_db)):
    return {
        "engine": get_inference_engine().health(),
        "models": [
            {"id": m.id, "version": m.version, "description": m.description, "map_score": m.map_score,
             "latency": m.latency, "is_active": m.is_active,
             "created_at": m.created_at.isoformat() if m.created_at else None}
            for m in db.query(Model).order_by(Model.id.desc()).all()
        ],
    }
