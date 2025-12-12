import mysql from 'mysql2/promise';

// Create connection pool
export const pool = mysql.createPool({
  host: 'localhost',
  port: 3307, // Change this to your MySQL port (e.g., 3307)
  user: 'root',
  password: '', // Update with your MySQL password
  database: 'golden_ticket_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Initialize database tables
export async function initDatabase() {
  const connection = await pool.getConnection();
  try {
    // Create tables if they don't exist
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        balance DECIMAL(10, 2) DEFAULT 1000.00
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INT PRIMARY KEY AUTO_INCREMENT,
        item_name VARCHAR(100) NOT NULL,
        quantity INT DEFAULT 1,
        price DECIMAL(10, 2) DEFAULT 100.00
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        item_id INT,
        status ENUM('SUCCESS', 'FAILED', 'ROLLBACK') NOT NULL,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Check if we need to seed data
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    if ((users as any)[0].count === 0) {
      await connection.query("INSERT INTO users (name, balance) VALUES ('Demo User', 1000.00)");
    }

    const [items] = await connection.query('SELECT COUNT(*) as count FROM inventory');
    if ((items as any)[0].count === 0) {
      await connection.query("INSERT INTO inventory (item_name, quantity, price) VALUES ('Golden Ticket', 1, 100.00)");
    }

    console.log('✅ Database initialized successfully');
  } finally {
    connection.release();
  }
}
