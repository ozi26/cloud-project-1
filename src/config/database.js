// Import Pool from the PostgreSQL package.
const { Pool } = require("pg");

// Create a connection pool for the database.
const pool = new Pool({
  // Database server address.
  host: process.env.DB_HOST,

  // PostgreSQL default port.
  port: Number(process.env.DB_PORT || 5432),

  // Database name.
  database: process.env.DB_NAME,

  // Database username.
  user: process.env.DB_USER,

  // Database password.
  password: process.env.DB_PASSWORD,

  // Enable SSL when connecting to a database configured for SSL.
  // We will improve certificate verification when configuring RDS.
  ssl: process.env.DB_SSL === "true"
    ? { rejectUnauthorized: false }
    : false,
});

// Create our tasks table if it does not already exist.
async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      completed BOOLEAN DEFAULT FALSE,
      file_key TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log("Database initialized successfully.");
}

// Export the connection pool and initialization function.
module.exports = {
  pool,
  initializeDatabase,
};
