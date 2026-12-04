from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """全局配置：所有敏感信息通过 .env / 环境变量注入，代码中不含任何密钥。"""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # 基本信息
    PROJECT_NAME: str = "EcoEye"
    HOST: str = "0.0.0.0"
    PORT: int = 5000
    CORS_ORIGINS: str = "*"

    # JWT
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    # 数据库（默认 SQLite 零依赖；MySQL 示例：mysql+pymysql://user:pass@host:3306/ecoeye?charset=utf8mb4）
    DATABASE_URL: str = "sqlite:///./ecoeye.db"

    # 文件存储：local | minio
    STORAGE_BACKEND: str = "local"
    LOCAL_UPLOAD_DIR: str = "uploads"
    PUBLIC_BASE_URL: str = "http://localhost:5000"
    MINIO_ENDPOINT: str = ""
    MINIO_ACCESS_KEY: str = ""
    MINIO_SECRET_KEY: str = ""
    MINIO_BUCKET: str = "ecoeye"
    MINIO_SECURE: bool = False

    # AI 推理引擎：mock | http | custom
    INFERENCE_ENGINE: str = "mock"
    INFERENCE_HTTP_URL: str = ""
    INFERENCE_HTTP_API_KEY: str = ""
    INFERENCE_TIMEOUT: float = 15.0

    # 默认管理员（首次启动自动创建，请务必修改密码）
    DEFAULT_ADMIN_USERNAME: str = "admin"
    DEFAULT_ADMIN_EMAIL: str = "admin@example.com"
    DEFAULT_ADMIN_PASSWORD: str = "admin123456"


settings = Settings()
