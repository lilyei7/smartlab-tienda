import bcrypt from 'bcrypt';
import { getDb } from './init';

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

export interface UserWithPassword extends User {
  password: string;
}

export async function createUser(email: string, password: string, name: string, role: string = 'user') {
  const db = getDb();
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const stmt = db.prepare(`
      INSERT INTO users (email, password, name, role)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(email, hashedPassword, name, role);
    return { success: true, userId: result.lastInsertRowid };
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return { success: false, error: 'Email already exists' };
    }
    return { success: false, error: error.message };
  }
}

export async function getUserByEmail(email: string): Promise<UserWithPassword | null> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email) as UserWithPassword | null;
}

export async function getUserByUsername(username: string): Promise<UserWithPassword | null> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE name = ?');
  return stmt.get(username) as UserWithPassword | null;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function updateUserPassword(userId: number, newPassword: string) {
  const db = getDb();
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  try {
    const stmt = db.prepare(`
      UPDATE users SET password = ? WHERE id = ?
    `);
    const result = stmt.run(hashedPassword, userId);
    return { success: true, changes: result.changes };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export function getAllUsers(): User[] {
  const db = getDb();
  const stmt = db.prepare('SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC');
  return stmt.all() as User[];
}

export function deleteUser(id: number): boolean {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM users WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function updateUserRole(id: number, role: string): boolean {
  const db = getDb();
  const stmt = db.prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
  const result = stmt.run(role, id);
  return result.changes > 0;
}
