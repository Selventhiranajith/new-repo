import React, { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Button } from "react-bootstrap";
import { FaEye } from "react-icons/fa";
import "../styles/MemberDashboard.css";
import { useUser } from "../context/UserContext";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const MemberDashboard = () => {
  const { user } = useUser();
  const username = user?.FullName || "Member";
  const userId = user?.UserId;

  const [tasks, setTasks] = useState([]);
  const [updates, setUpdates] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Fetch tasks
  useEffect(() => {
    if (!userId) return;
    (async () => {
      try {
        const res = await axios.get(`${BASE}/tasks/${userId}`);
        setTasks(res.data || []);
      } catch (err) {
        console.error("Error fetching member tasks:", err);
      }
    })();
  }, [userId]);

  // Prepare recent updates
  useEffect(() => {
    const recentTaskUpdates = tasks
      .slice(-5)
      .reverse()
      .map((t) => ({
        id: `task-${t.TaskId}`,
        TaskName: t.TaskName,
        Status: t.Status,
        Description: t.Description || "-",
        CreateDate: t.CreateDate,
        CompleteDate: t.CompleteDate || "-",
      }));
    setUpdates(recentTaskUpdates);
  }, [tasks]);

  // KPI
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.Status?.toLowerCase() === "completed").length;
  const pendingTasks = tasks.filter((t) => t.Status?.toLowerCase() === "pending").length;

  const handleShow = (task) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const handleClose = () => {
    setSelectedTask(null);
    setShowModal(false);
  };

  return (
    <div className="dashboard">
      <div className="dash-header">
        <h2 className="welcome">Welcome, {username}</h2>
      </div>

      {/* KPI Cards */}
      <div className="cards">
        <div className="card balance"><h3>Total Tasks</h3><p>{totalTasks}</p></div>
        <div className="card income"><h3>Completed Tasks</h3><p>{completedTasks}</p></div>
        <div className="card expenses"><h3>Pending Tasks</h3><p>{pendingTasks}</p></div>
      </div>

      {/* Recent Task Updates Table */}
      <div className="card updates-table">
        <h3>Recent Task Updates</h3>
        {updates.length === 0 ? (
          <p>No recent updates</p>
        ) : (
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task Name</th>
                <th>Status</th>
                <th>Description</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {updates.map((u) => (
                <tr key={u.id}>
                  <td>{u.TaskName}</td>
                  <td>{u.Status}</td>
                  <td>{u.Description}</td>
                  <td>{u.CompleteDate !== "-" ? u.CompleteDate : u.CreateDate}</td>
                  <td>
                    <Button variant="primary" size="sm" onClick={() => handleShow(u)}>
                      <FaEye />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal for Task Details */}
      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Task Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTask && (
            <div>
              <p><strong>Task Name:</strong> {selectedTask.TaskName}</p>
              <p><strong>Status:</strong> {selectedTask.Status}</p>
              <p><strong>Description:</strong> {selectedTask.Description}</p>
              <p><strong>Create Date:</strong> {selectedTask.CreateDate}</p>
              <p><strong>Complete Date:</strong> {selectedTask.CompleteDate}</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MemberDashboard;
