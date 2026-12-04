const mysql = require('mysql2/promise');
const { config } = require('./env');

const pool = mysql.createPool({
  host: config.database.host || 'localhost',
  port: config.database.port,
  user: config.database.user || 'root',
  password: config.database.password,
  database: config.database.name || 'asistencia_biometrica',
  waitForConnections: true,
  connectionLimit: config.database.connectionLimit,
  queueLimit: 0,
  dateStrings: ['DATE', 'DATETIME'],
  charset: 'utf8mb4',
});

async function verifyDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.query('SELECT 1');
  } finally {
    connection.release();
  }
}

module.exports = { pool, verifyDatabaseConnection };