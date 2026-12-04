from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config.db_config import get_db
from app.dependencies.auth import get_current_user
from app.inference import get_inference_engine
from app.models.item import Prediction, Task
from app.models.user import User
from app.schemas.task import PredictionCallback, TaskDetailResponse, TaskResponse
from app.services.storage_service import save_upload_file

router = APIRouter(prefix="/api/tasks", tags=["tasks"])
# 兼容旧版前端的 /api/takes/ 上传路径
compat_router = APIRouter(prefix="/api/takes", tags=["tasks"])


def _check_access(task_owner_id: int, user: User):
    if user.role != "admin" and user.id != task_owner_id:
        raise HTTPException(status_code=403, detail="无权访问该记录")


async def _upload_and_infer(file: UploadFile, device_id: Optional[int], db: Session, user: User) -> Task:
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="文件为空")
    try:
        file_url = save_upload_file(file, content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"文件保存失败: {e}")

    task = Task(user_id=user.id, device_id=device_id, file_url=file_url, status="running",
                created_at=datetime.utcnow())
    db.add(task)
    db.commit()
    db.refresh(task)

    try:
        result = get_inference_engine().predict(content, file.filename or "")
        task.status = "done"
        task.category = result.category
        task.label = result.label
        task.confidence = result.confidence
        task.model_version = result.model_version
        db.add(Prediction(task_id=task.id, result_json=result.model_dump(), created_at=datetime.utcnow()))
    except Exception as e:
        task.status = "failed"
        db.add(Prediction(task_id=task.id, result_json={"error": str(e)}, created_at=datetime.utcnow()))
    db.commit()
    db.refresh(task)
    return task


@router.post("/upload", response_model=TaskResponse)
async def upload_task(
    file: UploadFile = File(...),
    device_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await _upload_and_infer(file, device_id, db, user)


@compat_router.post("/", response_model=TaskResponse)
async def upload_task_compat(
    file: UploadFile = File(...),
    device_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await _upload_and_infer(file, device_id, db, user)


@router.get("", response_model=List[TaskResponse])
@router.get("/", response_model=List[TaskResponse], include_in_schema=False)
def list_tasks(
    category: Optional[str] = None,
    limit: int = 200,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Task)
    if user.role != "admin":
        q = q.filter(Task.user_id == user.id)
    if category:
        q = q.filter(Task.category == category)
    return q.order_by(Task.created_at.desc(), Task.id.desc()).limit(limit).all()


@router.get("/user/{user_id}", response_model=List[TaskResponse])
def get_user_tasks(user_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _check_access(user_id, user)
    return db.query(Task).filter(Task.user_id == user_id).order_by(Task.created_at.desc(), Task.id.desc()).all()


@router.get("/{task_id}", response_model=TaskDetailResponse)
def get_task(task_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    _check_access(task.user_id, user)
    data = TaskResponse.model_validate(task).model_dump()
    data["results"] = task.predictions
    data["feedbacks"] = task.feedbacks
    return TaskDetailResponse.model_validate(data)


@router.post("/{task_id}/result")
def add_prediction(
    task_id: int,
    body: PredictionCallback,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """供外部异步推理服务回调写入结果（仅管理员）。"""
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="需要管理员权限")
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    task.status = "done"
    for field in ("result_url", "category", "label", "confidence", "model_version"):
        value = getattr(body, field)
        if value is not None:
            setattr(task, field, value)
    prediction = Prediction(task_id=task.id, result_json=body.result_json, created_at=datetime.utcnow())
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    return {"msg": "结果添加成功", "prediction_id": prediction.id}
