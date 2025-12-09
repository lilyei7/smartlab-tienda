const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.join(process.cwd(), 'smartlab.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

async function createAdmin() {
  try {
    // Initialize tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        total_price REAL NOT NULL,
        shipping_address TEXT NOT NULL,
        phone TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        product_price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        FOREIGN KEY(order_id) REFERENCES orders(id)
      )
    `);

    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const stmt = db.prepare(`
      INSERT INTO users (email, password, name, role)
      VALUES (?, ?, ?, ?)
    `);
    
    // Delete existing admin if exists
    db.prepare('DELETE FROM users WHERE name = ?').run('admin');
    
    stmt.run('admin@admin.com', hashedPassword, 'admin', 'admin');
    
    console.log('✓ Admin creado exitosamente!');
    console.log('Usuario: admin');
    console.log('Contraseña: admin123');
    console.log('\nAccede en: http://localhost:3000/admin');
    
    db.close();
  } catch (error) {
    console.error('Error:', error);
    db.close();
  }
}

createAdmin();
