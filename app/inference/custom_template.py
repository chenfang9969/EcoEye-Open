from app.inference.base import BaseInferenceEngine, BoundingBox, InferenceResult  # noqa: F401


class CustomInferenceEngine(BaseInferenceEngine):
    """本地模型接入模板（留空）。

    使用方法：
    1. 在 .env 中设置 ``INFERENCE_ENGINE=custom``
    2. 在 ``__init__`` 中加载你的模型权重，例如：
           from ultralytics import YOLO
           self.model = YOLO("weights/best.pt")
       或 ONNX Runtime：
           import onnxruntime as ort
           self.session = ort.InferenceSession("weights/best.onnx")
    3. 在 ``predict`` 中完成：解码图片 -> 推理 -> 把检测结果映射到四大类
       （可回收物 / 厨余垃圾 / 有害垃圾 / 其他垃圾）-> 返回 ``InferenceResult``。
    """

    engine_name = "custom"
    model_version = "custom-unset"

    def __init__(self):
        # TODO: 在此加载你的模型
        pass

    def predict(self, image_bytes: bytes, filename: str = "") -> InferenceResult:
        # TODO: 在此实现推理逻辑，示例返回结构见 InferenceResult
        raise NotImplementedError(
            "尚未接入模型：请编辑 app/inference/custom_template.py 实现 predict()"
        )
