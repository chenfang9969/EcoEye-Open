import React, { useEffect, useState } from "react";
import api, { errMsg } from "../lib/api";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export const CATEGORIES = ["可回收物", "厨余垃圾", "有害垃圾", "其他垃圾"];

export const categoryColor = (category) => {
  switch (category) {
    case "可回收物": return "bg-blue-100 text-blue-800";
    case "厨余垃圾": return "bg-green-100 text-green-800";
    case "有害垃圾": return "bg-red-100 text-red-800";
    case "其他垃圾": return "bg-gray-100 text-gray-800";
    default: return "bg-gray-100 text-gray-800";
  }
};

export const statusText = (s) =>
  ({ done: "已完成", failed: "失败", running: "处理中", pending: "待处理" }[s] || s);

/** 任务详情弹窗：展示原图、识别结果、置信度，并支持提交人工纠错。 */
export default function TaskDetailDialog({ taskId, onClose }) {
  const [task, setTask] = useState(null);
  const [label, setLabel] = useState(CATEGORIES[0]);
  const [comment, setComment] = useState("");

  const load = async () => {
    try {
      const res = await api.get(`/tasks/${taskId}`);
      setTask(res.data);
    } catch (err) {
      alert(errMsg(err, "获取详情失败"));
      onClose();
    }
  };

  useEffect(() => {
    if (taskId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const submitFeedback = async () => {
    try {
      await api.post("/feedbacks", { task_id: taskId, label, comment });
      setComment("");
      alert("纠错反馈已提交，感谢！");
      load();
    } catch (err) {
      alert(errMsg(err, "提交失败"));
    }
  };

  if (!taskId) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 relative">
        <button className="absolute top-2 right-3 text-gray-500 hover:text-gray-800" onClick={onClose}>✕</button>
        {!task ? (
          <p>加载中...</p>
        ) : (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">任务 #{task.id}</h3>
            <img src={task.result_url || task.file_url} alt="任务图片" className="w-full h-60 object-contain bg-gray-50 rounded" />
            <div className="text-sm space-y-1">
              <p>状态：{statusText(task.status)}</p>
              <p>
                分类：
                {task.category ? (
                  <span className={`px-2 py-1 rounded-full text-xs ${categoryColor(task.category)}`}>{task.category}</span>
                ) : "-"}
                {task.label && <span className="ml-2">（{task.label}）</span>}
              </p>
              <p>置信度：{task.confidence != null ? `${(task.confidence * 100).toFixed(1)}%` : "-"}</p>
              <p>模型版本：{task.model_version || "-"}</p>
              <p>时间：{task.created_at ? new Date(task.created_at).toLocaleString() : "-"}</p>
            </div>
            {task.results?.length > 0 && (
              <details className="text-xs">
                <summary className="cursor-pointer text-gray-600">查看原始推理 JSON</summary>
                <pre className="bg-gray-50 p-2 rounded overflow-x-auto">{JSON.stringify(task.results[0].result_json, null, 2)}</pre>
              </details>
            )}
            {task.feedbacks?.length > 0 && (
              <div className="text-sm">
                <p className="font-medium">已有纠错反馈：</p>
                <ul className="list-disc pl-5 text-gray-600">
                  {task.feedbacks.map((f) => (
                    <li key={f.id}>{f.label}{f.comment ? ` - ${f.comment}` : ""}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="border-t pt-3 space-y-2">
              <p className="font-medium text-sm">人工纠错</p>
              <select className="border rounded px-2 py-1 text-sm w-full" value={label} onChange={(e) => setLabel(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <Input placeholder="备注（可选）" value={comment} onChange={(e) => setComment(e.target.value)} />
              <Button size="sm" onClick={submitFeedback}>提交纠错</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
