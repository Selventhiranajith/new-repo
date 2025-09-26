
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// ============== MYSQL (pool) ==============
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}


app.post("/sendmail", async (req, res) => {
  const { to, subject, text } = req.body;

  try {
    console.log(
      "SMTP_USER?",
      !!process.env.SMTP_USER,
      "SMTP_PASS?",
      !!process.env.SMTP_PASSWORD
    );

    const port = Number(process.env.SMTP_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST, // e.g. smtp.gmail.com
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    await transporter.verify();

    const info = await transporter.sendMail({
      from: `"mailer" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html: `<h2 style="color:blue;">I'm Invoice Generator 🚀</h2>`,
    });

    return res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error("Send mail error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ------------------ Fake Auth (Header-based) ------------------
function authMiddleware(req, res, next) {
  const userId = req.headers["userid"];
  if (!userId) return res.status(401).json({ error: "User not authenticated" });
  req.userId = userId;
  next();
}

// forgot-password
app.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    // check user
    const rows = await q("SELECT UserId FROM Users WHERE UserName = ?", [email]);
    // always respond with generic message to prevent email enumeration
    const generic = { message: "If the account exists, an OTP has been sent." };
    if (!rows.length) return res.json(generic);

    // generate OTP
    const otp = genOTP();
    const expires = Date.now() + 10 * 60 * 1000; // 10 min

    await q("UPDATE Users SET reset_token=?, reset_expires=? WHERE UserName=?", [
      otp,
      expires,
      email,
    ]);

    // send mail
    const port = Number(process.env.SMTP_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    await transporter.verify();
    await transporter.sendMail({
      from: `"Task management" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Your OTP Code - Task management",
      text: `Your OTP code is: ${otp}`,
      html: `<p>Your OTP code is: <b style="font-size:18px;color:blue;">${otp}</b></p>
             <p>This code will expire in 10 minutes.</p>`,
    });

    console.log("🔢 OTP sent to", email, "=>", otp);
    return res.json(generic);
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});



// reset-password
app.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "Missing data" });

    const rows = await q(
      "SELECT UserId, reset_expires FROM Users WHERE UserName=? AND reset_token=?",
      [email, otp]
    );

    if (!rows.length) return res.status(400).json({ message: "Invalid OTP" });

    const { UserId, reset_expires } = rows[0];
    if (Date.now() > Number(reset_expires))
      return res.status(400).json({ message: "OTP expired" });

    const hash = await bcrypt.hash(newPassword, HASH_ROUNDS);
    await q(
      "UPDATE Users SET Password=?, reset_token=NULL, reset_expires=NULL WHERE UserId=?",
      [hash, UserId]
    );

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});






// Helpers
const genOTP = () => String(Math.floor(100000 + Math.random() * 900000)); // 6-digit
const HASH_ROUNDS = 10;

// ================== ROUTES ==================
// Health
app.get("/", (req, res) => res.send("backendgood"));

// Roles
app.get("/roles", async (req, res) => {
  try {
    const rows = await q("SELECT * FROM Roles");
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create user (password hashed)
app.post("/create-user", async (req, res) => {
  try {
    const { FullName, UserName, Password, AdminId } = req.body;
    const RoleId = AdminId === 2005 ? 1 : 2;
    const CreateDate = new Date().toISOString().split("T")[0];

    const exist = await q("SELECT UserId FROM Users WHERE UserName = ?", [UserName]);
    if (exist.length) return res.status(400).json({ message: "UserName already exists" });

    const hash = await bcrypt.hash(Password, HASH_ROUNDS);
    const result = await q(
      "INSERT INTO Users (RoleId, FullName, UserName, Password, CreateDate) VALUES (?, ?, ?, ?, ?)",
      [RoleId, FullName, UserName, hash, CreateDate]
    );
    res.json({ message: "User created successfully", UserId: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Login (supports hashed + legacy plaintext)
app.post("/login", async (req, res) => {
  try {
    const { UserName, Password } = req.body;
    const rows = await q(
      `SELECT u.UserId, u.UserName, u.FullName, u.Password, r.RoleName
       FROM Users u 
       INNER JOIN Roles r ON u.RoleId = r.RoleId
       WHERE u.UserName = ?`, 
      [UserName]
    );

    if (!rows.length) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const user = rows[0];
    let ok = false;

    try {
      ok = await bcrypt.compare(Password, user.Password);
    } catch {}

    if (!ok) {
      ok = (Password === user.Password); // legacy fallback
    }

    if (!ok) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    res.json({ 
      UserId: user.UserId, 
      UserName: user.UserName, 
      FullName: user.FullName,   // ✅ include full name
      RoleName: user.RoleName 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



// (Optional) Legacy forgot route you had earlier — keep if you still need it
// Body: { FullName, UserName, NewPassword }
app.post("/forgot-password-legacy", async (req, res) => {
  try {
    const { FullName, UserName, NewPassword } = req.body;
    const rows = await q("SELECT * FROM Users WHERE FullName = ? AND UserName = ?", [FullName, UserName]);
    if (!rows.length) return res.status(400).json({ message: "Full name or username is incorrect" });
    const hash = await bcrypt.hash(NewPassword, HASH_ROUNDS);
    await q("UPDATE Users SET Password = ? WHERE FullName = ? AND UserName = ?", [hash, FullName, UserName]);
    res.json({ message: "Password updated successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Change full name (auth not included here)
app.post("/change-fullname", async (req, res) => {
  try {
    const { OldFullName, UserName, Password, NewFullName } = req.body;
    const rows = await q("SELECT * FROM Users WHERE FullName = ? AND UserName = ?", [OldFullName, UserName]);
    if (!rows.length) return res.status(400).json({ message: "Invalid old name or username" });

    // password check: handle hash or legacy
    const user = rows[0];
    let ok = false;
    try { ok = await bcrypt.compare(Password, user.Password); } catch {}
    if (!ok) ok = (Password === user.Password);
    if (!ok) return res.status(400).json({ message: "Password is incorrect" });

    await q(
      "UPDATE Users SET FullName = ? WHERE FullName = ? AND UserName = ?",
      [NewFullName, OldFullName, UserName]
    );
    res.json({ message: "Full name updated successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create task
app.post("/create-task", async (req, res) => {
  try {
    const { UserId, TaskName, Status, Description, Priority } = req.body;
    const CreateDate = new Date().toISOString().split("T")[0];
    const result = await q(
      `INSERT INTO Tasks (UserId, TaskName, Status, Description, CreateDate, Priority)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [UserId, TaskName, Status, Description, CreateDate, Priority]
    );
    res.json({ message: "Task created successfully", TaskId: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete task
app.delete("/delete-task/:TaskId", async (req, res) => {
  try {
    const { TaskId } = req.params;
    const result = await q("DELETE FROM Tasks WHERE TaskId = ?", [TaskId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get all tasks (with user name)
app.get("/tasks", async (req, res) => {
  try {
    const rows = await q(
      `SELECT 
        t.TaskId, t.TaskName, t.Status, t.Description, t.CreateDate, t.CompleteDate,
        u.UserId, u.FullName
       FROM Tasks t INNER JOIN Users u ON t.UserId = u.UserId`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update task
app.post("/update-task", async (req, res) => {
  try {
    const { TaskId, TaskName, Status, Description, Priority } = req.body;
    const rows = await q("SELECT Status FROM Tasks WHERE TaskId = ?", [TaskId]);
    if (!rows.length) return res.status(400).json({ message: "Task not found" });

    if (rows[0].Status === "Completed")
      return res.status(400).json({ message: "Task is already completed and cannot be updated" });

    if (Status === "Completed") {
      const CompleteDate = new Date().toISOString().split("T")[0];
      await q(
        `UPDATE Tasks
         SET TaskName = ?, Status = ?, Description = ?, Priority = ?, CompleteDate = ?
         WHERE TaskId = ?`,
        [TaskName, Status, Description, Priority, CompleteDate, TaskId]
      );
    } else {
      await q(
        `UPDATE Tasks
         SET TaskName = ?, Status = ?, Description = ?, Priority = ?
         WHERE TaskId = ?`,
        [TaskName, Status, Description, Priority, TaskId]
      );
    }
    res.json({ message: "Task updated successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get tasks for a user
app.get("/tasks/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const rows = await q("SELECT * FROM Tasks WHERE UserId = ?", [userId]);
    if (!rows.length) return res.status(404).json({ message: "No tasks found for this user" });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Users with task counts
app.get("/users", async (req, res) => {
  try {
    const rows = await q(
      `SELECT 
        u.UserId, u.FullName, u.UserName, u.RoleId, u.CreateDate,
        COUNT(t.TaskId) AS TotalTasks,
        SUM(CASE WHEN t.CompleteDate IS NOT NULL THEN 1 ELSE 0 END) AS CompletedTasks,
        SUM(CASE WHEN t.CompleteDate IS NULL THEN 1 ELSE 0 END) AS PendingTasks
       FROM Users u
       LEFT JOIN Tasks t ON u.UserId = t.UserId
       GROUP BY u.UserId, u.FullName, u.UserName, u.RoleId, u.CreateDate
       ORDER BY u.UserId;`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get all users
app.get("/getallusers", async (req, res) => {
  try {
    const users = await q("SELECT UserId, RoleId, FullName, UserName, CreateDate FROM Users");
    res.json({ users });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


app.post("/create-notification", async (req, res) => {
  try {
    const { Message, Description, target, userId } = req.body;
    if (!Message) {
      return res.status(400).json({ message: "Message is required" });
    }

    let users = [];

    // Select users based on target
    if (target === "all") {
      users = await q("SELECT UserId FROM Users");
    } else if (target === "admins") {
      users = await q("SELECT UserId FROM Users WHERE RoleId = 1");
    } else if (target === "members") {
      users = await q("SELECT UserId FROM Users WHERE RoleId = 2");
    } else if (target === "user") {
      if (!userId) {
        return res.status(400).json({ message: "UserId is required when target is 'user'" });
      }
      users = await q("SELECT UserId FROM Users WHERE UserId = ?", [userId]);
    } else {
      return res.status(400).json({ message: "Invalid target type" });
    }

    if (!users || users.length === 0) {
      return res.status(404).json({ message: "No users found for this target" });
    }

    const CreateDate = new Date();
    const values = users.map((u) => [
      u.UserId,
      Message,
      Description || null,
      false,
      CreateDate,
    ]);

    const result = await q(
      "INSERT INTO Notifications (UserId, Message, Description, IsRead, CreateDate) VALUES ?",
      [values]
    );

    res.json({
      message: "Notifications created successfully",
      insertedCount: result.affectedRows,
    });
  } catch (e) {
    console.error("Error creating notification:", e);
    res.status(500).json({ error: e.message });
  }
});


app.put("/update-notification", async (req, res) => {
  try {
    const { NotificationId, Message, Description, IsRead } = req.body;

    if (!NotificationId) {
      return res.status(400).json({ message: "NotificationId is required" });
    }

    // check if notification exists
    const exist = await q("SELECT NotificationId FROM Notifications WHERE NotificationId = ?", [NotificationId]);
    if (!exist.length) {
      return res.status(404).json({ message: "Notification not found" });
    }

    // build dynamic update query
    let fields = [];
    let values = [];

    if (Message !== undefined) {
      fields.push("Message = ?");
      values.push(Message);
    }
    if (Description !== undefined) {
      fields.push("Description = ?");
      values.push(Description);
    }
    if (IsRead !== undefined) {
      fields.push("IsRead = ?");
      values.push(IsRead);
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(NotificationId);

    const sql = `UPDATE Notifications SET ${fields.join(", ")} WHERE NotificationId = ?`;
    await q(sql, values);

    res.json({ message: "Notification updated successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/delete-notification", async (req, res) => {
  try {
    const { NotificationId } = req.body;

    if (!NotificationId) {
      return res.status(400).json({ message: "NotificationId is required" });
    }

    // check if exists
    const exist = await q("SELECT NotificationId FROM Notifications WHERE NotificationId = ?", [NotificationId]);
    if (!exist.length) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await q("DELETE FROM Notifications WHERE NotificationId = ?", [NotificationId]);

    res.json({ message: "Notification deleted successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/notifications/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // validate user
    const user = await q("SELECT UserId FROM Users WHERE UserId = ?", [userId]);
    if (!user.length) {
      return res.status(404).json({ message: "User not found" });
    }

    // fetch notifications
    const notifications = await q(
      "SELECT NotificationId, Message, Description, IsRead, CreateDate FROM Notifications WHERE UserId = ? ORDER BY CreateDate DESC",
      [userId]
    );

    res.json({ userId, notifications });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
// Get notifications with count
app.get("/notifications/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // validate user
    const user = await q("SELECT UserId FROM Users WHERE UserId = ?", [userId]);
    if (!user.length) {
      return res.status(404).json({ message: "User not found" });
    }

    // fetch notifications
    const notifications = await q(
      "SELECT NotificationId, Message, Description, IsRead, CreateDate FROM Notifications WHERE UserId = ? ORDER BY CreateDate DESC",
      [userId]
    );

    // unread count
    const unreadCount = await q(
      "SELECT COUNT(*) as count FROM Notifications WHERE UserId = ? AND IsRead = false",
      [userId]
    );

    res.json({ 
      userId, 
      notifications, 
      unreadCount: unreadCount[0].count 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});


// ============== START ==============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
