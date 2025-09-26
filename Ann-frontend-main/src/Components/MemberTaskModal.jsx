import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import API from "../api";

const MemberTaskModal = ({ show, handleClose, editTask, refreshTasks }) => {
  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const [task, setTask] = useState({
    TaskName: "",
    Description: "",
    Status: "Pending",
    Priority: "Low",
    UserId: "",
    DueDate: getTodayDate(),
  });

  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (show) {
      API.get("/getallusers")
        .then((res) => setUsers(res.data.users))
        .catch((err) => console.error(err));
    }
  }, [show]);

  useEffect(() => {
    if (editTask) {
      setTask(editTask);
    } else {
      setTask({
        TaskName: "",
        Description: "",
        Status: "Pending",
        Priority: "Low",
        UserId: "",
        DueDate: getTodayDate(),
      });
    }
  }, [editTask, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!task.UserId) {
      alert("Please select a user to assign the task.");
      return;
    }

    try {
      const url = editTask
        ? `http://localhost:5000/update-task`
        : `http://localhost:5000/create-task`;

      const payload = { ...task };
      if (editTask) payload.TaskId = editTask.TaskId;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        // ✅ Always refresh table after save/update
        if (typeof refreshTasks === "function") {
          await refreshTasks();
        }
        handleClose();
      } else {
        alert("Error: " + (result.error || result.message || "Something went wrong"));
      }
    } catch (error) {
      alert("Request failed: " + error.message);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{editTask ? "Edit Task" : "Add Task"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Assign User</Form.Label>
            <Form.Select
              name="UserId"
              value={task.UserId}
              onChange={handleChange}
              required
            >
              <option value="">Select User</option>
              {users.map((user) => (
                <option key={user.UserId} value={user.UserId}>
                  {user.FullName}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Task Name</Form.Label>
            <Form.Control
              type="text"
              name="TaskName"
              value={task.TaskName}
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
              value={task.Description}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select name="Status" value={task.Status} onChange={handleChange}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Incomplete">Incomplete</option>
              <option value="Start">Start</option>
              <option value="Testing">Testing</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Priority</Form.Label>
            <Form.Select name="Priority" value={task.Priority} onChange={handleChange}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Due Date</Form.Label>
            <Form.Control
              type="date"
              name="DueDate"
              value={task.DueDate}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editTask ? "Update" : "Save Task"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default MemberTaskModal;
