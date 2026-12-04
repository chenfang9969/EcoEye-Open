import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import Sidebar from "@/components/Sidebar.jsx";
import api from "../../lib/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get("/stats/overview").then((r) => setData(r.data)).catch(() => setError(true));
  }, []);

  const dot = { task: "bg-green-500", feedback: "bg-yellow-500" };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">系统控制台</h1>
        {error && <p className="text-red-600 mb-4">统计数据加载失败，请确认后端已启动。</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {[
            ["总用户数", data?.total_users],
            ["检测总数", data?.total_tasks],
            ["今日检测数", data?.today_tasks],
            ["平均置信度", data ? `${(data.avg_confidence * 100).toFixed(1)}%` : undefined],
          ].map(([title, value]) => (
            <Card key={title}>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">{title}</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold">{value ?? "-"}</div></CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader><CardTitle>最近活动</CardTitle></CardHeader>
            <CardContent>
              {data?.recent_activities?.length ? (
                <div className="space-y-4">
                  {data.recent_activities.map((a, i) => (
                    <div key={i} className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${dot[a.type] || "bg-blue-500"}`}></div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{a.title}</p>
                        <p className="text-sm text-muted-foreground">{a.desc}</p>
                        <p className="text-xs text-muted-foreground">{a.time ? new Date(a.time).toLocaleString() : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">暂无活动</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>快速操作</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button className="h-16" onClick={() => navigate("/user-management")}>用户管理</Button>
                <Button className="h-16" onClick={() => navigate("/device-management")}>设备管理</Button>
                <Button className="h-16" onClick={() => navigate("/records")}>检测记录</Button>
                <Button className="h-16" onClick={() => navigate("/visualization")}>可视化大屏</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>系统状态</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-lg ${data ? "bg-green-50" : "bg-red-50"}`}>
                <h3 className="font-semibold">API 服务</h3>
                <p className={data ? "text-green-600" : "text-red-600"}>{data ? "运行正常" : "无法连接"}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold">AI 推理引擎</h3>
                <p className="text-blue-600">
                  {data ? `${data.inference_engine.engine} / ${data.inference_engine.model_version}` : "-"}
                </p>
              </div>
              <div className={`p-4 rounded-lg ${data?.offline_devices ? "bg-yellow-50" : "bg-green-50"}`}>
                <h3 className="font-semibold">监控设备</h3>
                <p className={data?.offline_devices ? "text-yellow-600" : "text-green-600"}>
                  {data ? `${data.online_devices}/${data.total_devices} 在线` : "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
