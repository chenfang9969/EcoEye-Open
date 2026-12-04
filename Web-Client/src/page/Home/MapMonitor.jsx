import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import Sidebar from "@/components/Sidebar.jsx";
import api from "../../lib/api";

/**
 * 地图监控：目前基于设备经纬度绘制相对坐标点位图（零第三方依赖）。
 * 如需接入真实地图，可在下方 map 容器处替换为 高德 / 百度 / Leaflet 等 SDK，
 * 设备数据（lat/lng）已经由后端 /api/devices 提供。
 */
export default function MapMonitor() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/devices").then((r) => setDevices(r.data)).catch((e) => console.error("获取设备失败", e));
  }, []);

  const located = devices.filter((d) => d.lat != null && d.lng != null);
  const lats = located.map((d) => d.lat);
  const lngs = located.map((d) => d.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const pos = (v, min, max) => (max === min ? 50 : 10 + ((v - min) / (max - min)) * 80);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">地图监控</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader><CardTitle>设备列表</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {devices.length === 0 && <p className="text-gray-500 text-sm">暂无设备</p>}
                {devices.map((device) => (
                  <div
                    key={device.id}
                    className={`p-3 border rounded-lg cursor-pointer ${selected?.id === device.id ? "border-blue-500 bg-blue-50" : ""}`}
                    onClick={() => setSelected(device)}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold">{device.name}</h3>
                      <span className={`inline-block w-3 h-3 rounded-full ${device.status === "online" ? "bg-green-500" : "bg-red-500"}`}></span>
                    </div>
                    <p className="text-sm text-gray-500">{device.location}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>{selected ? `${selected.name} - 位置监控` : "请选择监控点"}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* 在此容器中替换为真实地图 SDK */}
              <div className="bg-green-50 border h-96 rounded-lg relative overflow-hidden">
                {located.length === 0 && (
                  <p className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
                    暂无带经纬度的设备，请在“监控设备”中为设备填写坐标
                  </p>
                )}
                {located.map((d) => (
                  <button
                    key={d.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
                    style={{ left: `${pos(d.lng, minLng, maxLng)}%`, top: `${90 - (pos(d.lat, minLat, maxLat) - 10)}%` }}
                    onClick={() => setSelected(d)}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 border-white shadow ${d.status === "online" ? "bg-green-500" : "bg-red-500"} ${selected?.id === d.id ? "ring-4 ring-blue-300" : ""}`}></div>
                    <div className="text-xs font-semibold mt-1 whitespace-nowrap">{d.name}</div>
                  </button>
                ))}
              </div>

              {selected && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold">设备信息</h3>
                    <p>名称: {selected.name}</p>
                    <p>位置: {selected.location}</p>
                    <p>
                      状态:{" "}
                      <span className={selected.status === "online" ? "text-green-600" : "text-red-600"}>
                        {selected.status === "online" ? "在线" : "离线"}
                      </span>
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold">坐标</h3>
                    <p>纬度: {selected.lat ?? "-"}</p>
                    <p>经度: {selected.lng ?? "-"}</p>
                    <Button className="mt-2" size="sm" onClick={() => navigate("/monitor")}>查看实时画面</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
