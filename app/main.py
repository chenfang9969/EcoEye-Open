import os
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import RedirectResponse

from app.api import device_api, feedback_api, stats_api, task_api, user_api, user_manage_api
from app.config.db_config import Base, SessionLocal, engine
from app.core.config import settings
from app.dependencies.auth import hash_password
from app.master_tools.logger_tool import logging_config
import app.models  # noqa: F401  确保所有表被注册

log = logging_config.setup_basic_logging()


def init_default_admin():
    from app.models.user import User

    db = SessionLocal()
    try:
        if not db.query(User).filter(User.role == "admin").first():
            db.add(User(
                username=settings.DEFAULT_ADMIN_USERNAME,
                email=settings.DEFAULT_ADMIN_EMAIL,
                hashed_password=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
                role="admin",
            ))
            db.commit()
            log.info(f"已创建默认管理员: {settings.DEFAULT_ADMIN_USERNAME}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    os.makedirs(settings.LOCAL_UPLOAD_DIR, exist_ok=True)
    init_default_admin()
    yield


app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()] or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.LOCAL_UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.LOCAL_UPLOAD_DIR), name="uploads")

app.include_router(user_api.router)
app.include_router(user_manage_api.router)
app.include_router(device_api.router)
app.include_router(task_api.router)
app.include_router(task_api.compat_router)
app.include_router(feedback_api.router)
app.include_router(stats_api.router)


@app.get("/", include_in_schema=False)
async def root():
    return RedirectResponse(url="/docs")


@app.get("/health")
async def health():
    return {"status": "ok", "project": settings.PROJECT_NAME}


if __name__ == "__main__":
    uvicorn.run(app, host=settings.HOST, port=settings.PORT)
