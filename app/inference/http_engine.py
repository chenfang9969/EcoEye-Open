import time

from app.core.config import settings
from app.inference.base import BaseInferenceEngine, InferenceResult


class HttpInferenceEngine(BaseInferenceEngine):
    """远程推理适配器：把图片 POST 给独立部署的推理服务。

    约定：multipart 字段名 ``file``；响应 JSON 至少包含
    ``category``、``label``、``confidence``，可选 ``boxes``、``model_version``。
    """

    engine_name = "http"

    @property
    def model_version(self) -> str:
        return "remote"

    def predict(self, image_bytes: bytes, filename: str = "") -> InferenceResult:
        if not settings.INFERENCE_HTTP_URL:
            raise RuntimeError("未配置 INFERENCE_HTTP_URL，请在 .env 中设置远程推理服务地址")
        import httpx  # 懒加载，未使用 http 引擎时无需安装

        headers = {}
        if settings.INFERENCE_HTTP_API_KEY:
            headers["Authorization"] = f"Bearer {settings.INFERENCE_HTTP_API_KEY}"
        start = time.perf_counter()
        resp = httpx.post(
            settings.INFERENCE_HTTP_URL,
            files={"file": (filename or "image.png", image_bytes)},
            headers=headers,
            timeout=settings.INFERENCE_TIMEOUT,
        )
        resp.raise_for_status()
        data = resp.json()
        data.setdefault("model_version", "remote")
        data["engine_name"] = self.engine_name
        data["latency_ms"] = round((time.perf_counter() - start) * 1000, 3)
        return InferenceResult(**data)
