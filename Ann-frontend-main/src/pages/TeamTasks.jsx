import React, { useEffect, useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import API from "../api";
import "../styles/TeamTasks.css"; // reuse styling

const TeamTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await API.get("/tasks");
      setTasks(res.data || []);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  // KPI counts
  const KPI = useMemo(
    () => ({
      pending: tasks.filter((t) => t.Status === "Pending").length,
      inprog: tasks.filter((t) => t.Status === "In Progress").length,
      completed: tasks.filter((t) => t.Status === "Completed").length,
      hold: tasks.filter((t) => t.Status === "On Hold").length,
    }),
    [tasks]
  );

  return (
    <div className="tm-container">
      <h2 className="tm-title">Team Management</h2>
      <p className="tm-subtitle">Track tasks and manage team members</p>

      
      {/* Users Table */}
      <div className="tm-users-table-card">
        <h3>Team Members</h3>
        <table className="tm-users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((u) => (
                <tr key={u.UserId}>
                  <td>{u.FullName}</td>
                  <td>{u.UserName}</td>
                  <td>
                    <button
                      className="tm-btn-view"
                      onClick={() => setSelectedUser(u)}
                    >
                      <Icon icon="mdi:eye" width="18" height="18" /> View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ textAlign: "center" }}>
                  No team members available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* User + Tasks Modal */}
      {selectedUser && (
        <div className="tm-modal" onClick={() => setSelectedUser(null)}>
          <div className="tm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>User Details</h3>

            <div className="tm-user-details">
              <p><strong>Name:</strong> {selectedUser.FullName}</p>
              <p><strong>Username:</strong> {selectedUser.UserName}</p>
              <p><strong>Role:</strong> {selectedUser.RoleId}</p>
            </div>

            <h4>Tasks Assigned</h4>
            {tasks.filter((t) => t.UserId === selectedUser.UserId).length > 0 ? (
              <table className="tm-users-table">
                <thead>
                  <tr>
                    <th>Task Name</th>
                    <th>Status</th>
                    <th>Description</th>
                    <th>Create Date</th>
                    <th>Complete Date</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks
                    .filter((t) => t.UserId === selectedUser.UserId)
                    .map((t) => (
                      <tr key={t.TaskId}>
                        <td>{t.TaskName}</td>
                        <td>{t.Status}</td>
                        <td>{t.Description}</td>
                        <td>{t.CreateDate}</td>
                        <td>{t.CompleteDate || "-"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <p>No tasks assigned to this user.</p>
            )}

            <button onClick={() => setSelectedUser(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamTasks;
