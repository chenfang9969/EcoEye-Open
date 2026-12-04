import React, { useState, useEffect } from "react";
import api, { errMsg } from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../../components/ui/table";
import Sidebar from "@/components/Sidebar.jsx";

const EMPTY = { name: "", location: "", lat: "", lng: "", stream_url: "", status: "online" };

export default function DeviceManagement() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingDevice, setEditingDevice] = useState(null);

  const fetchDevices = async () => {
    try {
      const res = await api.get("/devices");
      setDevices(res.data);
    } catch (err) {
      console.error("获取设备失败:", err);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const buildPayload = () => ({
    name: form.name,
    location: form.location,
    status: form.status,
    lat: form.lat === "" ? null : Number(form.lat),
    lng: form.lng === "" ? null : Number(form.lng),
    stream_url: form.stream_url || null,
  });

  const handleSave = async () => {
    if (!form.name || !form.location) {
      alert("请填写设备名称和位置");
      return;
    }
    try {
      if (editingDevice) {
        await api.put(`/devices/${editingDevice.id}`, buildPayload());
      } else {
        await api.post("/devices", buildPayload());
      }
      setEditingDevice(null);
      setForm(EMPTY);
      fetchDevices();
    } catch (err) {
      alert(errMsg(err, "保存设备失败"));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("确定删除该设备吗？")) return;
    try {
      await api.delete(`/devices/${id}`);
      setDevices(devices.filter((d) => d.id !== id));
    } catch (err) {
      alert(errMsg(err, "删除设备失败"));
    }
  };

  const handleEdit = (d) => {
    setEditingDevice(d);
    setForm({
      name: d.name, location: d.location, status: d.status,
      lat: d.lat ?? "", lng: d.lng ?? "", stream_url: d.stream_url ?? "",
    });
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">监控设备管理</h1>

        <Card className="mb-6">
          <CardHeader><CardTitle>{editingDevice ? "编辑设备" : "添加新设备"}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input placeholder="设备名称" value={form.name} onChange={set("name")} />
              <Input placeholder="设备位置" value={form.location} onChange={set("location")} />
              <select className="border rounded px-3 py-2 text-sm" value={form.status} onChange={set("status")}>
                <option value="online">在线</option>
                <option value="offline">离线</option>
              </select>
              <Input placeholder="纬度 lat（可选）" type="number" value={form.lat} onChange={set("lat")} />
              <Input placeholder="经度 lng（可选）" type="number" value={form.lng} onChange={set("lng")} />
              <Input placeholder="视频/图片流地址（可选）" value={form.stream_url} onChange={set("stream_url")} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleSave}>{editingDevice ? "保存修改" : "添加设备"}</Button>
              {editingDevice && (
                <Button variant="outline" onClick={() => { setEditingDevice(null); setForm(EMPTY); }}>取消</Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>设备列表</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>设备名称</TableHead>
                  <TableHead>位置</TableHead>
                  <TableHead>坐标</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>最后活动</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {devices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell>{device.id}</TableCell>
                    <TableCell>{device.name}</TableCell>
                    <TableCell>{device.location}</TableCell>
                    <TableCell>{device.lat != null && device.lng != null ? `${device.lat}, ${device.lng}` : "-"}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${device.status === "online" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {device.status === "online" ? "在线" : "离线"}
                      </span>
                    </TableCell>
                    <TableCell>{device.lastActive ? new Date(device.lastActive).toLocaleString() : "-"}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(device)}>编辑</Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(device.id)}>删除</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {devices.length === 0 && <p className="text-gray-500 text-center py-6">暂无设备</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
