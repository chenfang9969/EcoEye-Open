from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.db_config import get_db
from app.dependencies.auth import get_current_user
from app.models.feedback import Feedback
from app.models.item import Task
from app.models.user import User
from app.schemas.feedback import FeedbackCreate, FeedbackResponse

router = APIRouter(prefix="/api/feedbacks", tags=["feedbacks"])


@router.post("", response_model=FeedbackResponse)
@router.post("/", response_model=FeedbackResponse, include_in_schema=False)
def create_feedback(body: FeedbackCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """提交人工纠错标注"""
    task = db.query(Task).filter(Task.id == body.task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    if user.role != "admin" and task.user_id != user.id:
        raise HTTPException(status_code=403, detail="无权对该记录提交反馈")
    feedback = Feedback(user_id=user.id, task_id=body.task_id, label=body.label, comment=body.comment)
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback


@router.get("/me", response_model=List[FeedbackResponse])
def my_feedbacks(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Feedback).filter(Feedback.user_id == user.id).order_by(Feedback.id.desc()).all()


@router.get("/task/{task_id}", response_model=List[FeedbackResponse])
def task_feedbacks(task_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    if user.role != "admin" and task.user_id != user.id:
        raise HTTPException(status_code=403, detail="无权访问")
    return db.query(Feedback).filter(Feedback.task_id == task_id).all()
