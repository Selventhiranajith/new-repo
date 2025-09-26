import React, { useState, useEffect, useMemo } from "react";
import API from "../api";
import { FaEdit, FaTrash } from "react-icons/fa";
import TaskModal from "../Components/MemberTaskModal";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "../styles/manage.css";

const ManageTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchTasks = async () => {
    if (!user) return;
    try {
      const res = await API.get("/tasks", { headers: { userid: user.userId } });
      setTasks(res.data || []);
      setFilteredTasks(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Filter tasks when searchTerm or filterType changes
  useEffect(() => {
    let filtered = tasks;

    if (filterType !== "all") {
      filtered = filtered.filter(
        (task) => (task.Status || "").toLowerCase() === filterType
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (task) =>
          task.TaskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.Description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (task.Status || "").toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTasks(filtered);
  }, [searchTerm, tasks, filterType]);

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await API.delete(`/delete-task/${id}`, { headers: { userid: user.userId } });
      setTasks((prev) => prev.filter((item) => item.TaskId !== id));
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete task");
    }
  };

  const capitalizeFirstLetter = (text) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  // PDF Download
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("All Tasks List", 14, 22);

    const tableColumn = ["Task Name", "Description", "Create Date", "Status"];
    const tableRows = filteredTasks.map((task) => [
      capitalizeFirstLetter(task.TaskName),
      capitalizeFirstLetter(task.Description),
      task.CreateDate?.slice(0, 10) || "-",
      task.Status || "-",
    ]);

    autoTable(doc, {
      startY: 30,
      head: [tableColumn],
      body: tableRows,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [22, 160, 133] },
    });

    doc.save("tasks_list.pdf");
  };

  // KPI counts for all statuses
  const KPI = useMemo(() => {
    const counts = {
      total: tasks.length,
      completed: 0,
      pending: 0,
      inProgress: 0,
      onHold: 0,
      incomplete: 0,
      start: 0,
      testing: 0,
    };

    tasks.forEach((t) => {
      const status = (t.Status || "").toLowerCase();
      switch (status) {
        case "completed":
          counts.completed += 1;
          break;
        case "pending":
          counts.pending += 1;
          break;
        case "in progress":
          counts.inProgress += 1;
          break;
        case "on hold":
          counts.onHold += 1;
          break;
        case "incomplete":
          counts.incomplete += 1;
          break;
        case "start":
          counts.start += 1;
          break;
        case "testing":
          counts.testing += 1;
          break;
        default:
          break;
      }
    });

    return counts;
  }, [tasks]);

  return (
    <div className="manage-container">
      <h2 className="title">Task Management</h2>
      <p className="subtitle">Track and manage your tasks efficiently</p>

      {/* KPI Cards */}
      <div className="manage-top-cards">
        <div
          className={`overview-card total ${filterType === "all" ? "active" : ""}`}
          onClick={() => setFilterType("all")}
        >
          <h3>All Tasks</h3>
          <p className="overview-amount">{KPI.total}</p>
        </div>
        <div
          className={`overview-card pending ${filterType === "pending" ? "active" : ""}`}
          onClick={() => setFilterType("pending")}
        >
          <h3>Pending</h3>
          <p className="overview-amount">{KPI.pending}</p>
        </div>
        <div
          className={`overview-card inprogress ${filterType === "in progress" ? "active" : ""}`}
          onClick={() => setFilterType("in progress")}
        >
          <h3>In Progress</h3>
          <p className="overview-amount">{KPI.inProgress}</p>
        </div>
        <div
          className={`overview-card completed ${filterType === "completed" ? "active" : ""}`}
          onClick={() => setFilterType("completed")}
        >
          <h3>Completed</h3>
          <p className="overview-amount">{KPI.completed}</p>
        </div>
        <div
          className={`overview-card onhold ${filterType === "on hold" ? "active" : ""}`}
          onClick={() => setFilterType("on hold")}
        >
          <h3>On Hold</h3>
          <p className="overview-amount">{KPI.onHold}</p>
        </div>
        <div
          className={`overview-card incomplete ${filterType === "incomplete" ? "active" : ""}`}
          onClick={() => setFilterType("incomplete")}
        >
          <h3>Incomplete</h3>
          <p className="overview-amount">{KPI.incomplete}</p>
        </div>
        <div
          className={`overview-card start ${filterType === "start" ? "active" : ""}`}
          onClick={() => setFilterType("start")}
        >
          <h3>Start</h3>
          <p className="overview-amount">{KPI.start}</p>
        </div>
        <div
          className={`overview-card testing ${filterType === "testing" ? "active" : ""}`}
          onClick={() => setFilterType("testing")}
        >
          <h3>Testing</h3>
          <p className="overview-amount">{KPI.testing}</p>
        </div>
        <div className="add-card">
          <button
            className="add-btn"
            onClick={() => {
              setEditTask(null);
              setShowModal(true);
            }}
          >
            + Add Task
          </button>
        </div>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="download-btn-container">
        <button className="download-btn" onClick={downloadPDF}>
          Download PDF
        </button>
      </div>

      <div className="tasks-card">
        <h3>
          {filterType === "all"
            ? "All Tasks"
            : filterType.charAt(0).toUpperCase() + filterType.slice(1)}{" "}
          List
        </h3>
        <table className="tasks-table">
          <thead>
            <tr>
              <th>Task Name</th>
              <th>Description</th>
              <th>Create Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((item) => (
              <tr key={item.TaskId}>
                <td>{capitalizeFirstLetter(item.TaskName)}</td>
                <td>{capitalizeFirstLetter(item.Description)}</td>
                <td>{item.CreateDate?.slice(0, 10) || "-"}</td>
                <td>
                  <span
                    className={`status-tag status-${(item.Status || "")
                      .toLowerCase()
                      .replace(/\s/g, "")}`}
                  >
                    {item.Status}
                  </span>
                </td>
                <td className="task-actions">
                  <FaEdit className="task-icon-edit" onClick={() => handleEdit(item)} />
                  <FaTrash className="task-icon-delete" onClick={() => handleDelete(item.TaskId)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TaskModal
        show={showModal}
        handleClose={() => setShowModal(false)}
        editTask={editTask}
        refreshTasks={fetchTasks}   // ✅ refresh on save/update
      />
    </div>
  );
};

export default ManageTasks;
