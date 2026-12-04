import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import Sidebar from "@/components/Sidebar.jsx";
import api from "../../lib/api";

const isVideo = (url) => /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(url || "");

export default function Monitor() {
  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/devices").then((r) => {
      setDevices(r.data);
      if (r.data.length) setSelected(r.data[0]);
    }).catch((e) => console.error("获取设备失败", e));
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">实时监控</h1>

        {devices.length === 0 && <p className="text-gray-500 mb-4">暂无设备，请管理员先在“监控设备”中添加。</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((device) => (
            <Card
              key={device.id}
              className={`cursor-pointer ${device.status === "offline" ? "opacity-70" : ""} ${selected?.id === device.id ? "ring-2 ring-green-500" : ""}`}
              onClick={() => setSelected(device)}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle>{device.name}</CardTitle>
                  <span className={`inline-block w-3 h-3 rounded-full ${device.status === "online" ? "bg-green-500" : "bg-red-500"}`}></span>
                </div>
                <p className="text-sm text-gray-500">{device.location}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  状态：
                  <span className={device.status === "online" ? "text-green-600" : "text-red-600"}>
                    {device.status === "online" ? "在线" : "离线"}
                  </span>
                </p>
                <p className="text-sm text-gray-500">
                  最后活动：{device.lastActive ? new Date(device.lastActive).toLocaleString() : "-"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>实时监控画面{selected ? ` - ${selected.name}` : ""}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-200 h-96 rounded-lg flex items-center justify-center overflow-hidden">
              {!selected ? (
                <p className="text-gray-500">请选择设备</p>
              ) : selected.stream_url ? (
                isVideo(selected.stream_url) ? (
                  <video src={selected.stream_url} controls autoPlay muted className="w-full h-full object-contain" />
                ) : (
                  <img src={selected.stream_url} alt="监控画面" className="w-full h-full object-contain" />
                )
              ) : (
                <div className="text-gray-500 text-center px-6 text-sm">
                  <p>该设备尚未配置视频流地址。</p>
                  <p>可在“监控设备”中填写 MJPEG / 图片快照 / mp4 / HLS(m3u8) 地址；</p>
                  <p>RTSP 流需先经 ffmpeg / MediaMTX 等转为 HLS 或 MJPEG 再接入。</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
