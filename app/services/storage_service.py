import io
import os
import uuid
from datetime import datetime

from fastapi import UploadFile

from app.core.config import settings


def _build_object_name(filename: str) -> str:
    ext = os.path.splitext(filename or "")[-1].lstrip(".").lower() or "png"
    return f"{datetime.now().strftime('%Y%m%d')}/{uuid.uuid4().hex}.{ext}"


def save_upload_file(file: UploadFile, content: bytes) -> str:
    """保存上传文件，返回可公开访问的 URL。后端由 STORAGE_BACKEND 决定。"""
    name = _build_object_name(file.filename)

    if settings.STORAGE_BACKEND == "minio":
        from app.config.minio_config import get_minio_client

        client = get_minio_client()
        bucket = settings.MINIO_BUCKET
        if not client.bucket_exists(bucket):
            client.make_bucket(bucket)
        client.put_object(
            bucket, name, io.BytesIO(content), length=len(content),
            content_type=file.content_type or "application/octet-stream",
        )
        scheme = "https" if settings.MINIO_SECURE else "http"
        return f"{scheme}://{settings.MINIO_ENDPOINT}/{bucket}/{name}"

    path = os.path.join(settings.LOCAL_UPLOAD_DIR, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(content)
    return f"{settings.PUBLIC_BASE_URL.rstrip('/')}/uploads/{name}"
