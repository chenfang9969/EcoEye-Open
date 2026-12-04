import { Link, useLocation, useNavigate } from "react-router-dom";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  let storedUser = null;
  try {
    storedUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    storedUser = null;
  }
  const role = storedUser?.role || "user";

  const userMenu = [
    { path: "/", label: "首页" },
    { path: "/monitor", label: "实时监控" },
    { path: "/map-monitor", label: "地图监控" },
    { path: "/trash-upload", label: "图片检测" },
    { path: "/records", label: "检测记录" },
    { path: "/profile", label: "个人中心" },
  ];

  const adminMenu = [
    { path: "/", label: "首页" },
    { path: "/dashboard", label: "系统控制台" },
    { path: "/user-management", label: "用户管理" },
    { path: "/device-management", label: "监控设备" },
    { path: "/trash-upload", label: "图片检测" },
    { path: "/records", label: "检测记录" },
    { path: "/monitor", label: "实时监控" },
    { path: "/map-monitor", label: "地图监控" },
    { path: "/visualization", label: "可视化大屏" },
    { path: "/profile", label: "个人中心" },
  ];

  const menu = role === "admin" ? adminMenu : userMenu;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("user_id");
    navigate("/login");
  };

  return (
    <div className="w-60 h-screen bg-gray-800 text-white p-4 flex flex-col shrink-0">
      <h2 className="text-lg font-bold mb-2">EcoEye</h2>
      {storedUser && (
        <p className="text-xs text-gray-400 mb-6">
          {storedUser.username}（{role === "admin" ? "管理员" : "普通用户"}）
        </p>
      )}
      <nav className="flex flex-col space-y-3 flex-1">
        {menu.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={
              location.pathname === item.path
                ? "text-green-400 font-semibold"
                : "hover:text-green-400"
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <button
        onClick={handleLogout}
        className="mt-4 text-left text-red-300 hover:text-red-400"
      >
        退出登录
      </button>
    </div>
  );
}

export default Sidebar;
