
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.get("/", (req, res) => {
  res.send("XTRANTRITRUNG KEY SERVER ONLINE");
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "online", database: "connected" });
  } catch (error) {
    res.status(500).json({ status: "error" });
  }
});

app.post("/verify", async (req, res) => {
  const { key } = req.body;

  if (!key) {
    return res.status(400).json({
      valid: false,
      message: "Missing key"
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM keys WHERE key_value = $1 AND active = TRUE",
      [key]
    );

    res.json({
      valid: result.rows.length > 0,
      message: result.rows.length > 0 ? "Key hợp lệ" : "Key không hợp lệ"
    });
  } catch (error) {
    res.status(500).json({ valid: false, message: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Key server running on ${PORT}`);
});
