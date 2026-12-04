import React, { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../../components/ui/table";
import Sidebar from "@/components/Sidebar.jsx";
import TaskDetailDialog, { CATEGORIES, categoryColor, statusText } from "@/components/TaskDetailDialog.jsx";
import api from "../../lib/api";

export default function Records() {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const res = await api.get("/tasks", { params: filter === "all" ? {} : { category: filter } });
        setRecords(res.data);
      } catch (err) {
        console.error("获取检测记录失败:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, [filter]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">检测记录</h1>
        <Card>
          <CardHeader>
            <CardTitle>历史检测记录</CardTitle>
            <div className="flex flex-wrap gap-2">
              {["all", ...CATEGORIES].map((c) => (
                <Button key={c} variant={filter === c ? "default" : "outline"} onClick={() => setFilter(c)}>
                  {c === "all" ? "全部" : c}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>任务ID</TableHead>
                  <TableHead>缩略图</TableHead>
                  <TableHead>分类结果</TableHead>
                  <TableHead>物体</TableHead>
                  <TableHead>置信度</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>检测时间</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.id}</TableCell>
                    <TableCell><img src={r.file_url} alt="" className="w-12 h-12 object-cover rounded" /></TableCell>
                    <TableCell>
                      {r.category ? (
                        <span className={`px-2 py-1 rounded-full text-xs ${categoryColor(r.category)}`}>{r.category}</span>
                      ) : "-"}
                    </TableCell>
                    <TableCell>{r.label || "-"}</TableCell>
                    <TableCell>{r.confidence != null ? `${(r.confidence * 100).toFixed(1)}%` : "-"}</TableCell>
                    <TableCell>{statusText(r.status)}</TableCell>
                    <TableCell>{r.created_at ? new Date(r.created_at).toLocaleString() : "-"}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => setSelectedId(r.id)}>查看详情</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!loading && records.length === 0 && <p className="text-gray-500 text-center py-6">暂无检测记录</p>}
          </CardContent>
        </Card>
      </div>
      {selectedId && <TaskDetailDialog taskId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
