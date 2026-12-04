from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, JSON, Float
from sqlalchemy.orm import relationship
from datetime import datetime

from app.config.db_config import Base


class Task(Base):
    """识别任务：一次图片上传 + 推理结果。"""
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    device_id = Column(Integer, ForeignKey("devices.id"), nullable=True)
    file_url = Column(String(500), nullable=False)
    task_type = Column(String(50), default="image")  # image / video / stream
    status = Column(String(20), default="pending")  # pending / running / done / failed
    category = Column(String(20), nullable=True)
    label = Column(String(100), nullable=True)
    confidence = Column(Float, nullable=True)
    model_version = Column(String(100), nullable=True)
    result_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="tasks")
    predictions = relationship("Prediction", back_populates="task", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="task", cascade="all, delete-orphan")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False)
    result_json = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    task = relationship("Task", back_populates="predictions")
