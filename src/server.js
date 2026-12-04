// Load environment variables.
require("dotenv").config();

// Import Express.
const express = require("express");

// Import security middleware.
const helmet = require("helmet");

// Import CORS.
const cors = require("cors");

// Import database functions.
const {
  pool,
  initializeDatabase,
} = require("./config/database");

// Import task routes.
const taskRoutes = require("./routes/tasks");

// Create the Express application.
const app = express();

// Allow JSON request bodies.
app.use(express.json());

// Add security headers.
app.use(helmet());

// Enable cross-origin requests.
// In production, restrict this to trusted frontend origins.
app.use(cors());

// Health-check endpoint.
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    application: "AWS Task Management API",
  });
});

// Connect task routes.
app.use("/api/tasks", taskRoutes);

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Central error handler.
app.use((error, req, res, next) => {
  console.error("Application error:", error);

  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "File exceeds the 5 MB upload limit",
    });
  }

  res.status(500).json({
    message: "Internal server error",
  });
});

// Define the application port.
const PORT = process.env.PORT || 3000;

// Start the application.
async function startServer() {
  try {
    // Initialize the database table.
    await initializeDatabase();

    // Confirm that the database is reachable.
    await pool.query("SELECT 1");

    // Start listening for requests.
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start application:", error);
    process.exit(1);
  }
}

// Run the application.
startServer();
