// src/Pages/Notifications.jsx
import React, { useState, useEffect } from "react";
import API from "../api";
import { FaTrash, FaEye } from "react-icons/fa";
import NotificationModal from "../Components/NotificationModal";
import "../styles/notification.css";
import { useNavigate } from "react-router-dom";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [modalData, setModalData] = useState(null);

  const [showViewModal, setShowViewModal] = useState(false); // separate for view
  const [showCreateModal, setShowCreateModal] = useState(false); // separate for create

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.UserId;
  const userRole = user?.Role;

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!userId) return;
    try {
      const res = await API.get(`/notifications/${userId}`);
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchNotifications();
  }, [userId]);

  const addNotification = (notification) => {
    setNotifications((prev) => [...prev, notification]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notification?")) return;
    try {
      await API.delete(`/delete-notification`, { data: { NotificationId: id } });
      setNotifications((prev) => prev.filter((n) => n.NotificationId !== id));
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete notification");
    }
  };

  const handleView = async (notification) => {
    try {
      setModalData(notification);
      setShowViewModal(true);

      if (!notification.IsRead) {
        await API.put("/update-notification", {
          NotificationId: notification.NotificationId,
          IsRead: true,
        });

        setNotifications((prev) =>
          prev.map((n) =>
            n.NotificationId === notification.NotificationId
              ? { ...n, IsRead: true }
              : n
          )
        );
      }
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  return (
    <div className="notification-container">
      <h2 className="title">Notifications</h2>
      <p className="subtitle">View and manage your notifications</p>

      {/* Admin: Create Notification button */}
      {userRole === "Admin" && (
        <div className="add-card">
          <button className="add-btn" onClick={() => setShowCreateModal(true)}>
            + Create Notification
          </button>
        </div>
      )}

      <div className="notifications-card">
        {notifications.length === 0 ? (
          <p className="no-data">No notifications found.</p>
        ) : (
          <table className="notifications-table">
            <thead>
              <tr>
                <th>Message</th>
                <th>Description</th>
                <th>Create Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((n) => (
                <tr
                  key={n.NotificationId}
                  style={{
                    fontWeight: n.IsRead ? "normal" : "700",
                    backgroundColor: n.IsRead ? "transparent" : "#f0f9ff",
                  }}
                >
                  <td>{n.Message}</td>
                  <td>{n.Description}</td>
                  <td>{n.CreateDate?.slice(0, 10) || "-"}</td>
                  <td>
                    <FaEye
                      className="notification-icon-view"
                      onClick={() => handleView(n)}
                    />
                    <FaTrash
                      className="notification-icon-delete"
                      onClick={() => handleDelete(n.NotificationId)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Notification Modal */}
      {showViewModal && modalData && (
        <div className="alert-modal" onClick={() => setShowViewModal(false)}>
          <div className="alert-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>{modalData.Message}</h3>
            <p>{modalData.Description}</p>
            <p>
              <strong>Date:</strong> {modalData.CreateDate?.slice(0, 10)}
            </p>
            <button onClick={() => setShowViewModal(false)}>Close</button>
          </div>
        </div>
      )}

      {/* Admin Create Notification Modal */}
      {userRole === "Admin" && (
        <NotificationModal
          show={showCreateModal}
          handleClose={() => setShowCreateModal(false)}
          addNotification={addNotification}
          userId={userId}
        />
      )}
    </div>
  );
};

export default Notifications;
