// Import Express.
const express = require("express");

// Import Multer for handling uploaded files.
const multer = require("multer");

// Import the PostgreSQL connection pool.
const { pool } = require("../config/database");

// Import our S3 upload function.
const { uploadToS3 } = require("../config/s3");

// Create an Express router.
const router = express.Router();

// Store uploaded files in memory temporarily.
const upload = multer({
  storage: multer.memoryStorage(),

  // Limit file uploads to 5 MB.
  limits: { fileSize: 5 * 1024 * 1024 },
});

// GET: Retrieve all tasks.
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// GET: Retrieve one task.
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST: Create a new task.
router.post("/", async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description)
       VALUES ($1, $2)
       RETURNING *`,
      [title.trim(), description || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT: Update an existing task.
router.put("/:id", async (req, res, next) => {
  try {
    const { title, description, completed } = req.body;

    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           completed = COALESCE($3, completed)
       WHERE id = $4
       RETURNING *`,
      [title, description, completed, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE: Remove a task.
router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

// POST: Upload a file associated with a task.
router.post("/:id/upload", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file",
      });
    }

    // Confirm that the task exists.
    const task = await pool.query(
      "SELECT id FROM tasks WHERE id = $1",
      [req.params.id]
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Generate a unique S3 object key.
    const key = `tasks/${req.params.id}/${Date.now()}-${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

    // Upload the file to S3.
    await uploadToS3(req.file, key);

    // Save the S3 object key in PostgreSQL.
    await pool.query(
      "UPDATE tasks SET file_key = $1 WHERE id = $2",
      [key, req.params.id]
    );

    res.json({
      message: "File uploaded successfully",
      file_key: key,
    });
  } catch (error) {
    next(error);
  }
});

// Export the router.
module.exports = router;
