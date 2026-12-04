import { Navigate, useRoutes } from "react-router-dom";
import Login from "@/page/Login.jsx";
import Register from "@/page/Register.jsx";
import Home from "@/page/Home/Home.jsx";
import Dashboard from "@/page/Home/Dashboard.jsx";
import DeviceManagement from "@/page/Home/DeviceManagement.jsx";
import MapMonitor from "@/page/Home/MapMonitor.jsx";
import Monitor from "@/page/Home/Monitor.jsx";
import Profile from "@/page/Home/Profile.jsx";
import Records from "@/page/Home/Records.jsx";
import UserManagement from "@/page/Home/UserManagement.jsx";
import Visualization from "@/page/Home/Visualization.jsx";
import TrashUpload from "@/page/Home/TrashUpload.jsx";

function ProtectedRoute({ children, adminOnly = false }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly) {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("user"));
    } catch {
      user = null;
    }
    if (user?.role !== "admin") return <Navigate to="/profile" replace />;
  }
  return children;
}

export default function Routes() {
  const routes = [
    { path: "/", element: <Home /> },
    { path: "/login", element: <Login /> },
    { path: "/register", element: <Register /> },
    { path: "/dashboard", element: <ProtectedRoute adminOnly><Dashboard /></ProtectedRoute> },
    { path: "/device-management", element: <ProtectedRoute adminOnly><DeviceManagement /></ProtectedRoute> },
    { path: "/user-management", element: <ProtectedRoute adminOnly><UserManagement /></ProtectedRoute> },
    { path: "/visualization", element: <ProtectedRoute adminOnly><Visualization /></ProtectedRoute> },
    { path: "/map-monitor", element: <ProtectedRoute><MapMonitor /></ProtectedRoute> },
    { path: "/monitor", element: <ProtectedRoute><Monitor /></ProtectedRoute> },
    { path: "/profile", element: <ProtectedRoute><Profile /></ProtectedRoute> },
    { path: "/records", element: <ProtectedRoute><Records /></ProtectedRoute> },
    { path: "/trash-upload", element: <ProtectedRoute><TrashUpload /></ProtectedRoute> },
    { path: "*", element: <Navigate to="/" replace /> },
  ];

  return useRoutes(routes);
}
