// server.js - The backend for our Feedback Wall application

// Import necessary packages
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config(); // To manage environment variables (like database credentials)

// --- 1. SETUP ---
const app = express();
const PORT = process.env.PORT || 3000;

// --- 2. MIDDLEWARE ---
// Enable CORS (Cross-Origin Resource Sharing) to allow your frontend to talk to this server
app.use(cors());
// Enable Express to parse JSON data from incoming requests
app.use(express.json());

// --- 3. DATABASE CONNECTION ---
// Create a connection pool to the MySQL database
const db = mysql
  .createPool({
    host: "localhost",
    user: "root",
    password: "", // No password
    database: "feedback_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  })
  .promise(); // Using .promise() enables us to use async/await with database queries

// Test the database connection
db.getConnection()
  .then((connection) => {
    console.log("Successfully connected to the MySQL database.");
    connection.release(); // Release the connection back to the pool
  })
  .catch((err) => {
    console.error("Error connecting to the database:", err);
  });

// --- 4. API ROUTES (THE CORE LOGIC) ---

// [GET] /api/feedback - Retrieve all feedback entries
app.get("/api/feedback", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM feedback ORDER BY created_at DESC"
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Failed to fetch feedback:", error);
    res.status(500).json({ message: "Error fetching data from the database." });
  }
});

// [POST] /api/feedback - Add a new feedback entry
app.post("/api/feedback", async (req, res) => {
  try {
    const { name, message } = req.body;

    // Basic validation
    if (!name || !message) {
      return res
        .status(400)
        .json({ message: "Name and message are required." });
    }

    const query = "INSERT INTO feedback (name, message) VALUES (?, ?)";
    const [result] = await db.query(query, [name, message]);

    res.status(201).json({
      message: "Feedback created successfully!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Failed to create feedback:", error);
    res.status(500).json({ message: "Error saving data to the database." });
  }
});

// --- 5. START THE SERVER ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
