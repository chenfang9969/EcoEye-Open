import hashlib
import time

from app.inference.base import BaseInferenceEngine, BoundingBox, InferenceResult

# 演示样本：覆盖四大类
_SAMPLES = [
    ("塑料瓶", "可回收物"),
    ("果皮", "厨余垃圾"),
    ("废电池", "有害垃圾"),
    ("纸巾", "其他垃圾"),
    ("易拉罐", "可回收物"),
    ("剩饭", "厨余垃圾"),
    ("过期药品", "有害垃圾"),
    ("烟蒂", "其他垃圾"),
]


class MockInferenceEngine(BaseInferenceEngine):
    """演示引擎：不依赖任何模型，按图片内容哈希稳定映射结果，用于跑通完整业务闭环。"""

    engine_name = "mock"
    model_version = "mock-v1.0"

    def predict(self, image_bytes: bytes, filename: str = "") -> InferenceResult:
        start = time.perf_counter()
        digest = hashlib.md5(image_bytes).digest()
        label, category = _SAMPLES[digest[0] % len(_SAMPLES)]
        confidence = round(0.86 + (digest[1] % 13) / 100, 2)
        box = BoundingBox(
            x1=0.2, y1=0.2, x2=0.8, y2=0.8,
            label=label, category=category, confidence=confidence,
        )
        return InferenceResult(
            category=category, label=label, confidence=confidence, boxes=[box],
            model_version=self.model_version, engine_name=self.engine_name,
            latency_ms=round((time.perf_counter() - start) * 1000, 3),
        )
