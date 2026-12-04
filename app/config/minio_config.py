from functools import lru_cache

from app.core.config import settings


@lru_cache(maxsize=1)
def get_minio_client():
    """懒加载 MinIO 客户端，仅在 STORAGE_BACKEND=minio 时使用。"""
    from minio import Minio

    if not settings.MINIO_ENDPOINT:
        raise RuntimeError("未配置 MINIO_ENDPOINT，请在 .env 中设置 MinIO 连接信息")
    return Minio(
        settings.MINIO_ENDPOINT,
        access_key=settings.MINIO_ACCESS_KEY,
        secret_key=settings.MINIO_SECRET_KEY,
        secure=settings.MINIO_SECURE,
    )
