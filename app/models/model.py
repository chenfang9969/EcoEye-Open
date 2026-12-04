from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from datetime import datetime
from app.config.db_config import Base

class Model(Base):
    __tablename__ = "models"

    id = Column(Integer, primary_key=True, index=True)
    version = Column(String(50), unique=True, nullable=False)
    description = Column(String(255))
    map_score = Column(Float)
    latency = Column(Float)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
