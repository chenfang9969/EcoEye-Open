import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import Sidebar from "@/components/Sidebar.jsx";
import api from "../../lib/api";

const COLORS = { 可回收物: "#3b82f6", 厨余垃圾: "#22c55e", 有害垃圾: "#ef4444", 其他垃圾: "#6b7280" };

function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (!total) return <p className="text-gray-500">暂无数据</p>;
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-8">
      <svg width="200" height="200" viewBox="0 0 200 200">
        <g transform="rotate(-90 100 100)">
          {data.map((d) => {
            const len = (d.count / total) * c;
            const el = (
              <circle
                key={d.category} cx="100" cy="100" r={r} fill="none"
                stroke={COLORS[d.category]} strokeWidth="32"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="100" y="105" textAnchor="middle" fontSize="20" fontWeight="bold">{total}</text>
      </svg>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.category} className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded" style={{ background: COLORS[d.category] }}></span>
            {d.category}：{d.count}（{d.percent}%）
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrendChart({ data }) {
  const W = 480, H = 220, P = 30;
  const max = Math.max(1, ...data.map((d) => d.count));
  const x = (i) => P + (i * (W - 2 * P)) / Math.max(1, data.length - 1);
  const y = (v) => H - P - (v / max) * (H - 2 * P);
  const points = data.map((d, i) => `${x(i)},${y(d.count)}`).join(" ");
  if (!data.some((d) => d.count > 0)) return <p className="text-gray-500">近 7 天暂无检测数据</p>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-64">
      <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke="#d1d5db" />
      <polyline points={points} fill="none" stroke="#16a34a" strokeWidth="2.5" />
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.count)} r="4" fill="#16a34a" />
          <text x={x(i)} y={y(d.count) - 8} textAnchor="middle" fontSize="11">{d.count}</text>
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#6b7280">{d.date.slice(5)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Visualization() {
  const [overview, setOverview] = useState(null);
  const [distribution, setDistribution] = useState([]);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [o, d, t] = await Promise.all([
          api.get("/stats/overview"), api.get("/stats/distribution"), api.get("/stats/trend"),
        ]);
        setOverview(o.data); setDistribution(d.data); setTrend(t.data);
      } catch (e) {
        console.error("加载统计失败", e);
      }
    };
    load();
  }, []);

  const cards = [
    ["今日检测数", overview?.today_tasks],
    ["平均置信度", overview ? `${(overview.avg_confidence * 100).toFixed(1)}%` : undefined],
    ["用户数", overview?.total_users],
    ["设备数", overview ? `${overview.online_devices}/${overview.total_devices} 在线` : undefined],
  ];

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="container mx-auto p-6 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6">可视化大屏</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {cards.map(([title, value]) => (
            <Card key={title}>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">{title}</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold">{value ?? "-"}</div></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>垃圾分类分布</CardTitle></CardHeader>
            <CardContent><div className="h-80 flex items-center justify-center"><DonutChart data={distribution} /></div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>近 7 天检测趋势</CardTitle></CardHeader>
            <CardContent><div className="h-80 flex items-center justify-center w-full"><TrendChart data={trend} /></div></CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
