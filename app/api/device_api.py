from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.db_config import get_db
from app.dependencies.auth import get_current_user, require_admin
from app.models.device import Device
from app.schemas.device import DeviceCreate, DeviceResponse, DeviceUpdate

router = APIRouter(prefix="/api/devices", tags=["devices"])


@router.get("", response_model=List[DeviceResponse], dependencies=[Depends(get_current_user)])
@router.get("/", response_model=List[DeviceResponse], include_in_schema=False, dependencies=[Depends(get_current_user)])
def get_devices(db: Session = Depends(get_db)):
    return db.query(Device).order_by(Device.id).all()


@router.post("", response_model=DeviceResponse, dependencies=[Depends(require_admin)])
@router.post("/", response_model=DeviceResponse, include_in_schema=False, dependencies=[Depends(require_admin)])
def add_device(device: DeviceCreate, db: Session = Depends(get_db)):
    new_device = Device(**device.model_dump(), last_active=datetime.utcnow())
    db.add(new_device)
    db.commit()
    db.refresh(new_device)
    return new_device


@router.put("/{device_id}", response_model=DeviceResponse, dependencies=[Depends(require_admin)])
def update_device(device_id: int, update: DeviceUpdate, db: Session = Depends(get_db)):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="设备不存在")
    for key, value in update.model_dump(exclude_unset=True).items():
        setattr(device, key, value)
    device.last_active = datetime.utcnow()
    db.commit()
    db.refresh(device)
    return device


@router.delete("/{device_id}", dependencies=[Depends(require_admin)])
def delete_device(device_id: int, db: Session = Depends(get_db)):
    device = db.query(Device).filter(Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="设备不存在")
    db.delete(device)
    db.commit()
    return {"msg": "删除成功"}
