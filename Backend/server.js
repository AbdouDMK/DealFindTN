require("dotenv").config({ path: "./.env" });
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend and images
app.use("/images", express.static(path.join(__dirname, "images")));
app.use(express.static(path.join(__dirname, "frontend")));

// DB Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect(err => {
  if (err) console.error("Database connection failed:", err);
  else console.log("✅ Connected to MySQL");
});

// AUTH MIDDLEWARE: Checks for a valid token in the headers
const verifyToken = (req, res, next) => {
    const token = req.headers["authorization"];
    if (!token) return res.status(403).json({ message: "Access denied. No token provided." });
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "YOUR_SECRET_KEY");
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};

// LOGIN ROUTE: Verifies credentials and issues a token
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    // For production, query your database for the user and use bcrypt.compareSync
    if (username === "admin" && password === "123456") {
        const token = jwt.sign({ user: "admin" }, process.env.JWT_SECRET || "YOUR_SECRET_KEY", { expiresIn: "2h" });
        return res.json({ success: true, token });
    }
    res.status(401).json({ success: false, message: "Invalid username or password" });
});

// GET DEALS: Public route
app.get("/api/deals", (req, res) => {
  db.query("SELECT * FROM deals ORDER BY id DESC", (err, results) => {
    if (err) res.status(500).json(err);
    else res.json(results);
  });
});

// POST DEALS: Protected route using verifyToken
app.post("/api/deals", verifyToken, (req, res) => {
  const { title, old_price, new_price, image, store, link } = req.body;
  const sql = "INSERT INTO deals (title, old_price, new_price, image, store, link) VALUES (?, ?, ?, ?, ?, ?)";
  db.query(sql, [title, old_price, new_price, image, store, link], (err, result) => {
    if (err) res.status(500).json(err);
    else res.json({ success: true, id: result.insertId });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Secure Server running on port ${PORT}`);
});