import React, { useEffect, useState } from "react";
import { Nav } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaTasks,
  FaClipboardList,
  FaSignOutAlt,
  FaBell,
} from "react-icons/fa";
import { useUser } from "../context/UserContext";
import API from "../api";
import ViewNotificationsModal from "./ViewNotificationsModal";

const Sidebar = ({ onClose, isMobile }) => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // ✅ Fetch notifications and unread count
  const fetchNotifications = async () => {
    if (!user?.UserId) return;
    try {
      const res = await API.get(`/notifications/${user.UserId}`);
      const allNotifications = res.data.notifications || [];
      setNotifications(allNotifications);

      // count unread notifications
      const unread = allNotifications.filter((n) => !n.IsRead).length;
      setNotificationCount(unread);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000); // refresh every 30s
    return () => clearInterval(interval);
  }, [user]);

  const handleNotificationClick = () => {
    setShowModal(true);
  };

  // ✅ Reusable NotificationIcon component
  const NotificationIcon = ({ showCount = true }) => (
    <div
      style={{ position: "relative", display: "inline-block", cursor: "pointer" }}
      onClick={handleNotificationClick}
    >
      <FaBell size={20} />
      {showCount && notificationCount > 0 && (
        <span
          style={{
            position: "absolute",
            top: "-6px",
            right: "-8px",
            background: "red",
            color: "white",
            borderRadius: "50%",
            padding: "2px 6px",
            fontSize: "0.7rem",
            fontWeight: "bold",
          }}
        >
          {notificationCount}
        </span>
      )}
    </div>
  );

  const adminMenu = [
    { id: "dashboard", label: "Dashboard", icon: <FaHome />, path: "/dashboard" },
    { id: "team-tasks", label: "Team Members", icon: <FaUsers />, path: "/team-tasks" },
    { id: "tasks", label: "Tasks", icon: <FaTasks />, path: "/tasks" },
    { id: "notification", label: "Notifications", icon: <NotificationIcon showCount={false} />, path: "/notifications" },
  ];

  const memberMenu = [
    { id: "member-dashboard", label: "Dashboard", icon: <FaHome />, path: "/member-dashboard" },
    { id: "my-tasks", label: "My Tasks", icon: <FaClipboardList />, path: "/my-tasks" },
    { id: "notification", label: "Notifications", icon: <NotificationIcon showCount={false} />, path: "/notifications" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const commonMenu = [{ id: "logout", label: "Logout", icon: <FaSignOutAlt />, action: handleLogout }];

  const role = user?.Role?.toLowerCase();
  const menuItems = role === "admin" ? [...adminMenu, ...commonMenu] : [...memberMenu, ...commonMenu];

  const initial = user?.FullName
    ? user.FullName.charAt(0).toUpperCase()
    : user?.UserName?.charAt(0).toUpperCase() || "U";

  return (
    <div className="sidebar d-flex flex-column" style={{ width: "250px", height: "100vh", position: "fixed" }}>
      {/* User Info */}
      <div className="p-4 border-bottom text-center">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2"
          style={{
            width: "60px",
            height: "60px",
            fontSize: "1.8rem",
            fontWeight: "bold",
            background: "var(--red)",
            color: "#fff",
          }}
        >
          {initial}
        </div>
        <h6 className="mb-0" style={{ color: "var(--ink)" }}>{user?.FullName || "Unknown User"}</h6>
        <small className="text-muted">{user?.UserName || "username@exam.com"}</small>

        {/* Notification Icon (with count) */}
        <div className="mt-3">
          <NotificationIcon showCount={true} />
        </div>
      </div>

      {/* Menu Items */}
      <Nav className="flex-column mt-3 sidebar-nav">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.id}
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => {
                if (item.action) item.action();
                else if (item.path) navigate(item.path);
                if (isMobile && typeof onClose === "function") onClose();
              }}
              role="button"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span className="me-2">{item.icon}</span>
              {item.label}
            </div>
          );
        })}
      </Nav>

      {/* Notifications Modal */}
      <ViewNotificationsModal
        show={showModal}
        handleClose={() => {
          setShowModal(false);
          fetchNotifications(); // update sidebar unread count
          // Optional: force full page refresh
          // window.location.reload();
        }}
        notifications={notifications.filter((n) => !n.IsRead)} // only unread
        onUpdated={fetchNotifications} // update sidebar after marking read
      />
    </div>
  );
};

export default Sidebar;
