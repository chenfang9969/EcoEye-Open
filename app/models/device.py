from sqlalchemy import Column, Integer, String, DateTime, Float
from datetime import datetime
from app.config.db_config import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    location = Column(String(200), nullable=False)
    status = Column(String(50), default="offline")
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    stream_url = Column(String(255), nullable=True)
    last_active = Column(DateTime, default=datetime.utcnow)
