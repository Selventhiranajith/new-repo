import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup"; 
import Dashboard from "./pages/Dashboard";
import ManageTasks from "./pages/ManageTasks";
import TeamTasks from "./pages/TeamTasks";
import Logout from "./pages/Logout";
import Layout from "./Components/Layout";
import ForgotPassword from "./ManagePassword/ForgotPassword";
import MemberDashboard from "./pages/MemberDashboard";
import MyTasks from "./pages/MyTasks";
import Notifications from "./pages/Notification";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  return (
    <Routes>
      {/* Login page */}
      <Route path="/login" element={<Login setUser={setUser} />} />

      {/* Signup page */}
      <Route path="/signup" element={<Signup />} />

      {/* Manage password */}
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin Dashboard */}
      <Route
        path="/dashboard"
        element={
          <Layout user={user} setUser={setUser}>
            <Dashboard user={user} />
          </Layout>
        }
      />

      {/* Team Tasks */}
      <Route
        path="/team-tasks"
        element={
          <Layout user={user} setUser={setUser}>
            <TeamTasks />
          </Layout>
        }
      />

      {/* Task Management page */}
      <Route
        path="/tasks"
        element={
          <Layout user={user} setUser={setUser}>
            <ManageTasks />
          </Layout>
        }
      />

      {/* ✅ Notifications */}
      <Route
        path="/notifications"
        element={
          <Layout user={user} setUser={setUser}>
            <Notifications />
          </Layout>
        }
      />

      {/* Logout page */}
      <Route
        path="/logout"
        element={
          <Layout user={user} setUser={setUser}>
            <Logout setUser={setUser} />
          </Layout>
        }
      />

      {/* Member Dashboard */}
      <Route
        path="/member-dashboard"
        element={
          <Layout user={user} setUser={setUser}>
            <MemberDashboard />
          </Layout>
        }
      />

      {/* My Tasks */}
      <Route
        path="/my-tasks"
        element={
          <Layout user={user} setUser={setUser}>
            <MyTasks />
          </Layout>
        }
      />

      {/* Default route */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;
