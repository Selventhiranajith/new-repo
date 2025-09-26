import React from "react";
import { Modal, Button } from "react-bootstrap";
import API from "../api";

const ViewNotificationsModal = ({ show, handleClose, notifications = [], onUpdated }) => {
  // ✅ Mark as Read handler
  const markAsRead = async (id) => {
    try {
      await API.put("/update-notification", {
        NotificationId: id,
        IsRead: 1,
      });

      // 🔄 Refresh sidebar icon + modal list
      if (typeof onUpdated === "function") {
        await onUpdated();
      }
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Unread Notifications</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {notifications.length === 0 ? (
          <p>No unread notifications.</p>
        ) : (
          <ul className="list-group">
            {notifications.map((n) => (
              <li
                key={n.NotificationId}
                className="list-group-item d-flex justify-content-between align-items-start"
              >
                <div>
                  <strong>{n.Message}</strong>
                  <p className="mb-1">{n.Description}</p>
                  <small className="text-muted">
                    {n.CreateDate?.slice(0, 10) || "-"}
                  </small>
                </div>
                {!n.IsRead && (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => markAsRead(n.NotificationId)}
                  >
                    Mark as Read
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ViewNotificationsModal;
