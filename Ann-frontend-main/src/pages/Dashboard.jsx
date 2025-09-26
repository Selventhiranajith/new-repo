// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Dashboard.css";

const AdminDashboard = () => {
  const [myTasks, setMyTasks] = useState([]);
  const [teamTasks, setTeamTasks] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));
  const username = user?.FullName || "Admin";

  useEffect(() => {
    let isMounted = true;

    const fetchTasks = async () => {
      try {
        const res = await axios.get("http://localhost:5000/tasks");
        const allTasks = Array.isArray(res.data) ? res.data : [];

        if (isMounted) {
          const my = allTasks.filter((t) => t.UserId === user?.UserId);
          const team = allTasks.filter((t) => t.UserId !== user?.UserId);

          setMyTasks(my);
          setTeamTasks(team);
        }
      } catch (err) {
        console.error("Error fetching tasks:", err);
      }
    };

    fetchTasks();
    return () => { isMounted = false; };
  }, [user?.UserId]);

  const allTasks = myTasks.concat(teamTasks);

  const statusList = [
    "Completed",
    "Pending",
    "In Progress",
    "On Hold",
    "Incomplete",
    "Start",
    "Testing",
  ];

  // Count tasks by status
  const getStatusCount = (status) =>
    allTasks.filter((t) => t.Status?.toLowerCase() === status.toLowerCase()).length;

  // Helper to render table rows
  const renderRows = (data) =>
    data.map((t, i) => (
      <tr key={t.TaskId || i}>
        <td>{t.TaskName || "Unnamed Task"}</td>
        <td>{t.Status || "N/A"}</td>
        <td>{t.FullName || t.AssignedTo || "Unknown"}</td>
      </tr>
    ));

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dash-header">
        <h2 className="welcome">Welcome, {username}</h2>
      </div>

      {/* KPI Cards */}
      <div className="cards">
        <div className="card balance">
          <h3>Total Tasks</h3>
          <p>{allTasks.length}</p>
        </div>

        {statusList.map((status) => (
          <div key={status} className="card">
            <h3>{status} Tasks</h3>
            <p>{getStatusCount(status)}</p>
          </div>
        ))}
      </div>

      {/* Tables */}
      <div className="row-tables">
        <div className="table-card">
          <h3>My Recent Tasks(admin)</h3>
          {myTasks.length === 0 ? (
            <p>No tasks found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Task Name</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>{renderRows(myTasks.slice(-5).reverse())}</tbody>
            </table>
          )}
        </div>

        <div className="table-card">
          <h3>Recent Team Tasks</h3>
          {teamTasks.length === 0 ? (
            <p>No team tasks found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Task Name</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>{renderRows(teamTasks.slice(-5).reverse())}</tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
