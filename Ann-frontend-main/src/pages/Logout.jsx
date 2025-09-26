import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";
import axios from "axios";
import "./../styles/Logout.css";

const Logout = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {
    FullName: "User",
    UserName: "User.gmail.com",
    userId: null,
  };

  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [lastLogin, setLastLogin] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user.userId) return;

      try {
        const incomeRes = await axios.get("http://localhost:5000/income", {
          headers: { userid: user.userId },
        });
        const incomeTotal = incomeRes.data.reduce((acc, item) => acc + parseFloat(item.Amount || item.amount), 0);
        setTotalIncome(incomeTotal);


        const expenseRes = await axios.get("http://localhost:5000/expenses", {
          headers: { userid: user.userId },
        });
        const expenseTotal = expenseRes.data.reduce((acc, item) => acc + parseFloat(item.Amount || item.amount), 0);
        setTotalExpense(expenseTotal);

        setCurrentBalance(incomeTotal - expenseTotal);

        // Last login (for demonstration, using current date/time)
        const now = new Date();
        const formatted = now.toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastLogin(formatted);

      } catch (err) {
        console.error("Failed to fetch account data:", err);
      }
    };

    fetchData();
  }, [user.userId]);

  return (
    <div className="logout-container">
      <div className="logout-card">

        {/* Profile Section */}
        <div className="profile-section text-center">
          <div
            className="profile-circle d-flex align-items-center justify-content-center mx-auto mb-2"
          >
            {user?.FullName ? user.FullName.charAt(0) : "U"}
          </div>
          <h2>{user.FullName}</h2>
          <p className="username">{user.UserName}</p>
        </div>

        {/* Account Summary Cards */}
        <div className="summary-box">
          <div className="income">
            Total Income <br /> <strong>LKR{totalIncome.toLocaleString()}</strong>
          </div>
          <div className="expense">
            Total Expenses <br /> <strong>LKR{totalExpense.toLocaleString()}</strong>
          </div>
        </div>

        {/* Account Details Table */}
        <div className="account-details">
          <h3>Account Details</h3>
          <table>
            <tbody>
              <tr>
                <td>Username:</td>
                <td>{user.FullName}</td>
              </tr>
              <tr>
                <td>Email:</td>
                <td>{user.UserName}</td>
              </tr>
              <tr>
                <td>Current Balance:</td>
                <td>LKR{currentBalance.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Last Login:</td>
                <td>{lastLogin}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Logout Button */}
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt className="logout-icon" /> Logout
        </button>

        <p className="footer-text">Thank you for using Expense Tracker</p>
      </div>
    </div>
  );
};

export default Logout;
