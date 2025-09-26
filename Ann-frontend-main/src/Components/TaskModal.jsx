import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import axios from "axios";

const TaskModal = ({ show, handleClose, addTask, editTask, userId }) => {
  const [task, setTask] = useState({
    TaskName: "",
    Description: "",
    Status: "Pending",
    Priority: "Low",
    UserId: userId || "",
    CreateDate: "",
  });

  // Reset or populate form when modal opens or editTask changes
  useEffect(() => {
    if (editTask) {
      setTask({
        TaskName: editTask.TaskName,
        Description: editTask.Description || "",
        Status: editTask.Status || "Pending",
        Priority: editTask.Priority || "Low",
        UserId: editTask.UserId || userId,
        CreateDate: editTask.CreateDate
          ? editTask.CreateDate.split("T")[0]
          : "",
      });
    } else {
      setTask({
        TaskName: "",
        Description: "",
        Status: "Pending",
        Priority: "Low",
        UserId: userId,
        CreateDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [editTask, show, userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTask) {
        // Update task
        const payload = {
          TaskId: editTask.TaskId,
          TaskName: task.TaskName,
          Description: task.Description,
          Status: task.Status,
          Priority: task.Priority,
        };
        const res = await axios.post("http://localhost:5000/update-task", payload);
        if (res.data?.message) {
          addTask();
          handleClose();
        }
      } else {
        // Create new task
        const payload = {
          UserId: task.UserId,
          TaskName: task.TaskName,
          Description: task.Description,
          Status: task.Status,
          Priority: task.Priority,
        };
        const res = await axios.post("http://localhost:5000/create-task", payload);
        if (res.data?.TaskId) {
          addTask();
          handleClose();
        }
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || error.message || "Something went wrong");
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{editTask ? "Update Task" : "Add Task"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* Task Name */}
          <Form.Group className="mb-3">
            <Form.Label>Task Name</Form.Label>
            <Form.Control
              type="text"
              name="TaskName"
              value={task.TaskName}
              onChange={handleChange}
              required
              disabled={!!editTask} // optional: make read-only when editing if you want
            />
          </Form.Group>

          {/* Description */}
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="Description"
              value={task.Description}
              onChange={handleChange}
              disabled={!!editTask} // optional
            />
          </Form.Group>

          {/* Status */}
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select name="Status" value={task.Status} onChange={handleChange}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Incomplete">Incomplete</option>
            </Form.Select>
          </Form.Group>

          {/* Priority */}
          <Form.Group className="mb-3">
            <Form.Label>Priority</Form.Label>
            <Form.Select
              name="Priority"
              value={task.Priority}
              onChange={handleChange}
              disabled={!!editTask} // optional
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </Form.Select>
          </Form.Group>

          {/* Create Date */}
          {!editTask && (
            <Form.Group className="mb-3">
              <Form.Label>Create Date</Form.Label>
              <Form.Control
                type="date"
                name="CreateDate"
                value={task.CreateDate}
                onChange={handleChange}
                required
                max={new Date().toISOString().split("T")[0]}
              />
            </Form.Group>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editTask ? "Update Task" : "Save Task"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default TaskModal;
