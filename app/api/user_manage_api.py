from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.db_config import get_db
from app.dependencies.auth import hash_password, require_admin
from app.models.user import User
from app.schemas.user import AdminUserCreate, UserResponse, UserRoleUpdate

router = APIRouter(prefix="/api/users_manager", tags=["users"], dependencies=[Depends(require_admin)])


def _fmt(u: User) -> dict:
    return {
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "role": u.role,
        "created_at": u.created_at.strftime("%Y-%m-%d") if u.created_at else None,
    }


@router.get("/users")
def get_users(db: Session = Depends(get_db)):
    return [_fmt(u) for u in db.query(User).order_by(User.id).all()]


@router.post("/users")
def add_user(user: AdminUserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.username == user.username).first():
        raise HTTPException(status_code=400, detail="用户名已存在")
    if db.query(User).filter(User.email == user.email).first():
        raise HTTPException(status_code=400, detail="邮箱已存在")
    if user.role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="角色只能是 user 或 admin")
    new_user = User(
        username=user.username, email=user.email,
        hashed_password=hash_password(user.password), role=user.role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"msg": "用户添加成功", "id": new_user.id}


@router.put("/users/{user_id}")
def update_user_role(user_id: int, body: UserRoleUpdate, db: Session = Depends(get_db)):
    if body.role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="角色只能是 user 或 admin")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    user.role = body.role
    db.commit()
    return _fmt(user)


@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="不能删除自己")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    db.delete(user)
    db.commit()
    return {"msg": "用户删除成功"}
