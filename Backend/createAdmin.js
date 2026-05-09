const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: "./.env" });

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL");

  const username = "admin";
  const password = "123456"; // CHANGE THIS LATER
  const hashed = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO admin_users (username, password) VALUES (?, ?)",
    [username, hashed],
    (err, result) => {
      if (err) throw err;
      console.log("✅ Admin user created!");
      db.end();
    }
  );
});
