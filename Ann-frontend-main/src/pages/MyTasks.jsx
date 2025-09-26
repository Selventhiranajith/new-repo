import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa"; // ✅ added FaPlus
import { Table, Form, Button } from "react-bootstrap";
import axios from "axios";
import TaskModal from "../Components/TaskModal.jsx"; 
import "../styles/MyTasks.css";
import { useUser } from "../context/UserContext";

const MemberTask = () => {
  const { user } = useUser();
  const userId = user?.UserId;

  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch tasks
  const fetchTasks = async () => {
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:5000/tasks/${userId}`);
      setTasks(res.data || []);
      setFilteredTasks(res.data || []);
    } catch (err) {
      console.error("Error fetching member tasks:", err);
    }
  };

  useEffect(() => { fetchTasks(); }, [userId]);

  useEffect(() => {
    if (!searchTerm) setFilteredTasks(tasks);
    else {
      const filtered = tasks.filter(
        t =>
          t.TaskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (t.Description && t.Description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredTasks(filtered);
    }
  }, [searchTerm, tasks]);

  // Add task
  const handleAddTask = () => {
    setEditTask(null); // ✅ ensures it's not edit mode
    setShowModal(true);
  };

  // Edit existing task
  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`http://localhost:5000/delete-task/${id}`);
      fetchTasks(); 
    } catch (err) {
      console.error("Error deleting task:", err);
      alert("Failed to delete task.");
    }
  };

  // Callback to refresh tasks after editing/adding
  const handleTaskUpdated = () => {
    setShowModal(false);
    setEditTask(null);
    fetchTasks();
  };

  return (
    <div className="tasks-container">
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h3 className="title">My Tasks</h3>
          <p className="subtitle">Track and manage your project tasks</p>
        </div>
        <Button className="tasks-add-btn" onClick={handleAddTask}>
          <FaPlus className="me-2" /> Add Task
        </Button>
      </div>

      <div className="tasks-search-bar my-3">
        <Form.Control
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="tasks-list-card mt-3">
        <h3>My Tasks</h3>
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>#</th>
              <th>Task Name</th>
              <th>Description</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.length === 0 ? (
              <tr><td colSpan="6" className="text-center">No tasks found.</td></tr>
            ) : (
              filteredTasks.map((t, index) => (
                <tr key={t.TaskId}>
                  <td>{index + 1}</td>
                  <td>{t.TaskName}</td>
                  <td>{t.Description || "-"}</td>
                  <td>{t.Status}</td>
                  <td>{t.Priority || "-"}</td>
                  <td className="tasks-actions">
                    <FaEdit className="task-icon-edit" onClick={() => handleEdit(t)} />
                    <FaTrash className="task-icon-delete" onClick={() => handleDelete(t.TaskId)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      {showModal && (
        <TaskModal
          show={showModal}
          handleClose={() => { setShowModal(false); setEditTask(null); }}
          addTask={handleTaskUpdated}
          editTask={editTask} // null = add mode
          userId={userId}
        />
      )}
    </div>
  );
};

export default MemberTask;
