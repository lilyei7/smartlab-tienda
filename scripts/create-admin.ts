import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcrypt';

const dbPath = path.join(process.cwd(), 'smartlab.db');
const db = new Database(dbPath);

async function createAdmin() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const stmt = db.prepare(`
      INSERT INTO users (email, password, name, role)
      VALUES (?, ?, ?, ?)
    `);
    
    stmt.run('admin@smartlab.com', hashedPassword, 'Admin', 'admin');
    
    console.log('✓ Admin creado exitosamente!');
    console.log('Email: admin@smartlab.com');
    console.log('Contraseña: admin123');
    console.log('\nAccede en: http://localhost:3000/admin');
    
    db.close();
  } catch (error) {
    console.error('Error:', error);
    db.close();
  }
}

createAdmin();
