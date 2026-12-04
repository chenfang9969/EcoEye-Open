# EcoEye · 垃圾分类智能识别平台（开源架构版）

前后端分离的垃圾分类识别平台**完整业务架构**：用户/权限、图片上传与识别任务、人工纠错反馈、设备与监控、统计大屏一应俱全。
**AI 模型部分刻意留空并插件化**——默认使用 Mock 引擎即可跑通全流程，环保部门或开发者只需接入自己的模型即可上线。

> 技术栈：FastAPI + SQLAlchemy ｜ React 19 + Vite + Tailwind ｜ SQLite / MySQL ｜ 本地存储 / MinIO

## 架构

```
[Web-Client  React/Vite]
        │ REST + JWT
        ▼
[FastAPI  app/]
  ├─ api/           路由（auth / users_manager / devices / tasks / feedbacks / stats）
  ├─ dependencies/  鉴权（get_current_user / require_admin）
  ├─ inference/     ★ AI 推理插件层（mock / http / custom）
  ├─ services/      存储抽象（local / MinIO）
  ├─ models/ schemas/
  └─ config/ core/  配置（.env 驱动）
        │
        ├─► 数据库：SQLite（默认） / MySQL
        └─► 文件存储：本地 uploads/（默认） / MinIO
```

## 快速开始（零依赖）

```bash
# 后端
pip install -r requirements.txt
cp .env.example .env          # 可选，全部有默认值
python -m uvicorn app.main:app --port 5000
# 接口文档 http://localhost:5000/docs
# 默认管理员：admin@example.com / admin123456（首次启动自动创建，请及时修改）

# 前端
cd Web-Client
cp .env.example .env          # 可选
npm install
npm run dev
```

Docker 一键启动：`docker compose up --build`（前端 http://localhost:8080 ，后端 http://localhost:5000）。

运行测试：`python -m pytest -q`

## 配置（.env）

所有敏感信息只通过环境变量/`.env` 注入，仓库内不含任何密钥。详见 [.env.example](.env.example)。

| 场景 | 配置 |
| --- | --- |
| 切换 MySQL | `DATABASE_URL=mysql+pymysql://user:pass@host:3306/ecoeye?charset=utf8mb4` |
| 切换 MinIO | `STORAGE_BACKEND=minio` + `MINIO_ENDPOINT / MINIO_ACCESS_KEY / MINIO_SECRET_KEY / MINIO_BUCKET` |
| 生产安全 | 修改 `SECRET_KEY`、`DEFAULT_ADMIN_PASSWORD`，收紧 `CORS_ORIGINS` |

## 接入你的 AI 模型

统一输出结构见 [app/inference/base.py](app/inference/base.py)：`category`（可回收物/厨余垃圾/有害垃圾/其他垃圾）、`label`、`confidence`、`boxes`、`model_version`。

1. **Mock（默认）**：`INFERENCE_ENGINE=mock`，演示用，不依赖任何模型。
2. **远程推理服务**：`INFERENCE_ENGINE=http`，配置 `INFERENCE_HTTP_URL`（可选 `INFERENCE_HTTP_API_KEY`）。
   平台以 `multipart/form-data` 字段 `file` POST 图片，服务返回 JSON：
   ```json
   {"category": "可回收物", "label": "塑料瓶", "confidence": 0.93,
    "boxes": [{"x1":0.1,"y1":0.1,"x2":0.8,"y2":0.9,"label":"塑料瓶","category":"可回收物","confidence":0.93}],
    "model_version": "yolov8n-v1"}
   ```
3. **本地模型（YOLO / ONNX / PyTorch）**：`INFERENCE_ENGINE=custom`，编辑
   [app/inference/custom_template.py](app/inference/custom_template.py)，在 `__init__` 加载权重、在 `predict` 返回 `InferenceResult`。

## API 概览

| 模块 | 路径 |
| --- | --- |
| 认证 | `POST /api/auth/register` `POST /api/auth/login` `GET /api/auth/me` |
| 用户管理（管理员） | `/api/users_manager/users` |
| 设备 | `/api/devices`（读：登录；写：管理员；含 lat/lng/stream_url） |
| 识别任务 | `POST /api/tasks/upload` `GET /api/tasks` `GET /api/tasks/{id}` `GET /api/tasks/user/{uid}` |
| 纠错反馈 | `POST /api/feedbacks` `GET /api/feedbacks/me` `GET /api/feedbacks/task/{id}` |
| 统计 | `/api/stats/overview` `/distribution` `/trend` `/models` |

## 目录

```
app/            后端    tests/        后端测试
Web-Client/     前端    docker-compose.yml  一键部署
```

## 路线图 / 欢迎贡献

- 接入真实地图 SDK（高德/百度/Leaflet）与 RTSP→HLS 转流
- 模型版本管理页面、基于纠错反馈的数据回流与微调
- 视频 / 流式识别（`task_type=video|stream`）

## 许可证

[MIT](LICENSE)
