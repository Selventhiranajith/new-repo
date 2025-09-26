import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import API from "../api";

const NotificationModal = ({ show, handleClose, addNotification }) => {
  const [notification, setNotification] = useState({
    Message: "",
    Description: "",
    target: "all",   // default
    userId: "",
  });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (show) {
      fetchUsers();
    }
  }, [show]);

  const fetchUsers = async () => {
    try {
      const res = await API.get("/getallusers");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Failed to load users", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNotification((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notification.Message) {
      alert("Message is required");
      return;
    }

    try {
      const res = await API.post("/create-notification", notification);
      addNotification({
        NotificationId: res.data.NotificationId,
        ...notification,
        IsRead: false,
        CreateDate: new Date().toISOString(),
      });
      handleClose();
      setNotification({ Message: "", Description: "", target: "all", userId: "" });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to create notification");
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Create Notification</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Target selection */}
          <Form.Group className="mb-3">
            <Form.Label>Send To</Form.Label>
            <Form.Select
              name="target"
              value={notification.target}
              onChange={handleChange}
            >
              <option value="all">All Users</option>
              <option value="admins">All Admins</option>
              <option value="members">All Members</option>
              <option value="user">Specific User</option>
            </Form.Select>
          </Form.Group>

          {/* Show user dropdown only if Specific User selected */}
          {notification.target === "user" && (
            <Form.Group className="mb-3">
              <Form.Label>Select User</Form.Label>
              <Form.Select
                name="userId"
                value={notification.userId}
                onChange={handleChange}
                required
              >
                <option value="">-- Select User --</option>
                {users.map((u) => (
                  <option key={u.UserId} value={u.UserId}>
                    {u.FullName} ({u.UserName})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Message</Form.Label>
            <Form.Control
              type="text"
              name="Message"
              value={notification.Message}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="Description"
              value={notification.Description}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Create
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default NotificationModal;
