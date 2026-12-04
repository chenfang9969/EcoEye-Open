import os
import tempfile

# 必须在导入 app 之前设置环境变量，使用临时 SQLite 与上传目录
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["LOCAL_UPLOAD_DIR"] = os.path.join(_tmp, "uploads")
os.environ["INFERENCE_ENGINE"] = "mock"
os.environ["STORAGE_BACKEND"] = "local"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _login(client, email, password):
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="module")
def admin_h(client):
    return _login(client, "admin@example.com", "admin123456")


@pytest.fixture(scope="module")
def user_h(client):
    r = client.post("/api/auth/register", json={"username": "tom", "email": "tom@example.com", "password": "pw123456"})
    assert r.status_code == 200, r.text
    return _login(client, "tom@example.com", "pw123456")


def test_health(client):
    assert client.get("/health").json()["status"] == "ok"


def test_auth_and_permissions(client, admin_h, user_h):
    assert client.get("/api/auth/me").status_code in (401, 403)
    assert client.get("/api/auth/me", headers=user_h).json()["username"] == "tom"
    # 重复注册
    r = client.post("/api/auth/register", json={"username": "tom", "email": "x@example.com", "password": "pw"})
    assert r.status_code == 400
    # 错误密码
    assert client.post("/api/auth/login", json={"email": "tom@example.com", "password": "bad"}).status_code == 401
    # 普通用户不能管理用户
    assert client.get("/api/users_manager/users", headers=user_h).status_code == 403
    users = client.get("/api/users_manager/users", headers=admin_h)
    assert users.status_code == 200 and len(users.json()) >= 2


def test_device_crud(client, admin_h, user_h):
    body = {"name": "监控点-001", "location": "A区", "lat": 31.23, "lng": 121.47, "stream_url": "http://x/live"}
    r = client.post("/api/devices", json=body, headers=admin_h)
    assert r.status_code == 200, r.text
    dev = r.json()
    assert dev["lat"] == 31.23 and dev["stream_url"] == "http://x/live"
    # 普通用户可读不可写
    assert client.post("/api/devices", json=body, headers=user_h).status_code == 403
    assert len(client.get("/api/devices", headers=user_h).json()) == 1
    r = client.put(f"/api/devices/{dev['id']}", json={"status": "offline"}, headers=admin_h)
    assert r.json()["status"] == "offline"
    assert client.delete(f"/api/devices/{dev['id']}", headers=admin_h).status_code == 200


def test_upload_infer_feedback_stats(client, admin_h, user_h):
    files = {"file": ("bottle.png", b"fake-image-bytes", "image/png")}
    r = client.post("/api/tasks/upload", files=files, headers=user_h)
    assert r.status_code == 200, r.text
    task = r.json()
    assert task["status"] == "done"
    assert task["category"] in ["可回收物", "厨余垃圾", "有害垃圾", "其他垃圾"]
    assert task["model_version"] == "mock-v1.0"

    lst = client.get("/api/tasks", headers=user_h).json()
    assert len(lst) == 1
    assert client.get(f"/api/tasks?category={task['category']}", headers=user_h).json()

    detail = client.get(f"/api/tasks/{task['id']}", headers=user_h).json()
    assert len(detail["results"]) == 1

    # 纠错反馈
    r = client.post("/api/feedbacks", json={"task_id": task["id"], "label": "其他垃圾", "comment": "识别错误"}, headers=user_h)
    assert r.status_code == 200, r.text
    assert len(client.get(f"/api/tasks/{task['id']}", headers=user_h).json()["feedbacks"]) == 1
    assert len(client.get(f"/api/feedbacks/task/{task['id']}", headers=user_h).json()) == 1

    # 统计
    ov = client.get("/api/stats/overview", headers=admin_h).json()
    assert ov["total_tasks"] == 1 and ov["inference_engine"]["engine"] == "mock"
    dist = client.get("/api/stats/distribution", headers=admin_h).json()
    assert sum(d["count"] for d in dist) == 1
    trend = client.get("/api/stats/trend", headers=admin_h).json()
    assert len(trend) == 7 and sum(t["count"] for t in trend) == 1
    assert client.get("/api/stats/models", headers=admin_h).status_code == 200

    # 兼容旧路径
    r = client.post("/api/takes/", files={"file": ("a.png", b"another", "image/png")}, headers=user_h)
    assert r.status_code == 200
