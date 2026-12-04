from typing import Optional

from app.core.config import settings
from app.inference.base import BaseInferenceEngine

_engine: Optional[BaseInferenceEngine] = None


def _build_engine() -> BaseInferenceEngine:
    name = settings.INFERENCE_ENGINE.lower()
    if name == "http":
        from app.inference.http_engine import HttpInferenceEngine
        return HttpInferenceEngine()
    if name == "custom":
        from app.inference.custom_template import CustomInferenceEngine
        return CustomInferenceEngine()
    from app.inference.mock_engine import MockInferenceEngine
    return MockInferenceEngine()


def get_inference_engine() -> BaseInferenceEngine:
    global _engine
    if _engine is None:
        _engine = _build_engine()
    return _engine


def reset_inference_engine() -> None:
    """测试或热重载时重置缓存的引擎实例。"""
    global _engine
    _engine = None
