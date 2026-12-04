import React, { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import api from "../../lib/api";
import Sidebar from "../../components/Sidebar";
import TaskDetailDialog, { categoryColor, statusText } from "../../components/TaskDetailDialog";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userResponse = await api.get("/auth/me");
        const userData = userResponse.data;
        setUser(userData);
        const res = await api.get(`/tasks/user/${userData.id}`);
        setTasks(res.data);
      } catch (error) {
        console.error("获取用户信息失败:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  if (loading) {
    return <div className="container mx-auto p-6">加载中...</div>;
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">个人中心</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardHeader><CardTitle>个人信息</CardTitle></CardHeader>
            <CardContent>
              {user && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">用户名</label>
                    <Input value={user.username} disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">邮箱</label>
                    <Input value={user.email} disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">角色</label>
                    <Input value={user.role === "admin" ? "管理员" : "普通用户"} disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">注册时间</label>
                    <Input value={user.created_at ? new Date(user.created_at).toLocaleString() : "-"} disabled />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader><CardTitle>检测历史</CardTitle></CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <p className="text-gray-500">暂无检测记录</p>
              ) : (
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div key={task.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center gap-3">
                        <img src={task.file_url} alt="" className="w-14 h-14 object-cover rounded" />
                        <div className="flex-1">
                          <h3 className="font-semibold">
                            任务 #{task.id}
                            {task.category && (
                              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${categoryColor(task.category)}`}>{task.category}</span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-500">状态: {statusText(task.status)}</p>
                          <p className="text-sm text-gray-500">
                            创建时间: {task.created_at ? new Date(task.created_at).toLocaleString() : "-"}
                          </p>
                        </div>
                        <Button variant="outline" onClick={() => setSelectedId(task.id)}>查看详情</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {selectedId && <TaskDetailDialog taskId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
