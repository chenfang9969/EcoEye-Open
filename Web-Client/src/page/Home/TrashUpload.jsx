import React, { useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import api, { errMsg } from "../../lib/api";
import Sidebar from "@/components/Sidebar.jsx";
import TaskDetailDialog, { categoryColor } from "@/components/TaskDetailDialog.jsx";

export default function TrashUpload() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progresses, setProgresses] = useState({});
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const topRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
    setTasks([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert("请先选择至少一张图片！");
      return;
    }
    setLoading(true);
    setProgresses({});
    setTasks([]);

    const uploaded = [];
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await api.post("/tasks/upload", formData, {
          onUploadProgress: (event) => {
            if (!event.total) return;
            const percent = Math.round((event.loaded * 100) / event.total);
            setProgresses((prev) => ({ ...prev, [file.name]: percent }));
          },
        });
        uploaded.push(res.data);
        setTasks([...uploaded]);
      }
      topRef.current?.scrollIntoView({ behavior: "smooth" });
      setFiles([]);
      setPreviews([]);
    } catch (err) {
      console.error("上传失败:", err);
      alert(errMsg(err, "上传失败"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex justify-center items-start p-6 overflow-y-auto">
        <div ref={topRef}></div>
        <Card className="w-full max-w-3xl shadow-lg rounded-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">垃圾分类图片上传</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Input type="file" accept="image/*" multiple onChange={handleFileChange} className="mb-2" />

            <div className="flex flex-wrap gap-4 mb-2">
              {previews.map((src, idx) => (
                <img key={idx} src={src} alt={`预览${idx}`} className="w-32 h-32 object-cover rounded-md border border-gray-300" />
              ))}
            </div>

            <Button onClick={handleUpload} disabled={loading} className="w-48 bg-green-500 hover:bg-green-600">
              {loading ? "识别中..." : "上传并分析"}
            </Button>

            {files.length > 0 && (
              <div className="w-full mt-2 space-y-2">
                {files.map((file) => (
                  <div key={file.name}>
                    <p className="text-sm">{file.name}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${progresses[file.name] || 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tasks.length > 0 && (
              <div className="mt-4 w-full space-y-2">
                <h2 className="text-lg font-semibold">识别结果（点击查看详情）</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 border rounded-md cursor-pointer hover:shadow-md transition flex gap-3"
                      onClick={() => setSelectedTaskId(task.id)}
                    >
                      <img src={task.file_url} alt="" className="w-20 h-20 object-cover rounded" />
                      <div className="flex-1 text-sm space-y-1">
                        <p className="font-medium">任务 #{task.id}</p>
                        {task.status === "failed" ? (
                          <p className="text-red-600">识别失败</p>
                        ) : (
                          <>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${categoryColor(task.category)}`}>{task.category}</span>
                            <span className="ml-2">{task.label}</span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(task.confidence || 0) * 100}%` }} />
                            </div>
                            <p className="text-xs text-gray-500">
                              置信度 {((task.confidence || 0) * 100).toFixed(1)}% · {task.model_version}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {selectedTaskId && <TaskDetailDialog taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />}
    </div>
  );
}
