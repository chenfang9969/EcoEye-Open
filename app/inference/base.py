from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

GARBAGE_CATEGORIES = ["可回收物", "厨余垃圾", "有害垃圾", "其他垃圾"]


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float
    label: str
    category: str
    confidence: float


class InferenceResult(BaseModel):
    """所有推理引擎统一的输出结构。"""
    category: str = Field(..., description="四大类之一")
    label: str = Field(..., description="具体物体名称，如 塑料瓶")
    confidence: float = Field(..., ge=0, le=1)
    boxes: List[BoundingBox] = []
    model_version: str = ""
    engine_name: str = ""
    latency_ms: float = 0.0
    raw: Optional[Dict[str, Any]] = None


class BaseInferenceEngine(ABC):
    """推理引擎抽象基类：实现 predict 即可接入任意模型。"""

    @property
    @abstractmethod
    def engine_name(self) -> str: ...

    @property
    @abstractmethod
    def model_version(self) -> str: ...

    @abstractmethod
    def predict(self, image_bytes: bytes, filename: str = "") -> InferenceResult: ...

    def health(self) -> dict:
        return {"engine": self.engine_name, "model_version": self.model_version, "status": "ok"}
