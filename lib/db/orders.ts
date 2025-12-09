import { getDb } from './init';

export interface OrderItem {
  id: number;
  order_id: number;
  product_name: string;
  product_price: number;
  quantity: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: string;
  total_price: number;
  shipping_address: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export function createOrder(
  userId: number,
  totalPrice: number,
  shippingAddress: string,
  phone: string,
  items: Array<{ product_name: string; product_price: number; quantity: number }>
): number | null {
  const db = getDb();

  try {
    const transaction = db.transaction(() => {
      // Insert order
      const orderStmt = db.prepare(`
        INSERT INTO orders (user_id, total_price, shipping_address, phone, status)
        VALUES (?, ?, ?, ?, 'pending')
      `);
      const orderResult = orderStmt.run(userId, totalPrice, shippingAddress, phone);
      const orderId = orderResult.lastInsertRowid as number;

      // Insert order items
      const itemStmt = db.prepare(`
        INSERT INTO order_items (order_id, product_name, product_price, quantity)
        VALUES (?, ?, ?, ?)
      `);

      for (const item of items) {
        itemStmt.run(orderId, item.product_name, item.product_price, item.quantity);
      }

      return orderId;
    });

    return transaction();
  } catch (error) {
    console.error('Error creating order:', error);
    return null;
  }
}

export function getOrderById(orderId: number, userId?: number): OrderWithItems | null {
  const db = getDb();

  let query = 'SELECT * FROM orders WHERE id = ?';
  const params: any[] = [orderId];

  if (userId) {
    query += ' AND user_id = ?';
    params.push(userId);
  }

  const orderStmt = db.prepare(query);
  const order = orderStmt.get(...params) as Order | undefined;

  if (!order) return null;

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const items = itemsStmt.all(orderId) as OrderItem[];

  return { ...order, items };
}

export function getUserOrders(userId: number): OrderWithItems[] {
  const db = getDb();

  const ordersStmt = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC');
  const orders = ordersStmt.all(userId) as Order[];

  return orders.map(order => {
    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const items = itemsStmt.all(order.id) as OrderItem[];
    return { ...order, items };
  });
}

export function getAllOrders(): OrderWithItems[] {
  const db = getDb();

  const ordersStmt = db.prepare('SELECT * FROM orders ORDER BY created_at DESC');
  const orders = ordersStmt.all() as Order[];

  return orders.map(order => {
    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const items = itemsStmt.all(order.id) as OrderItem[];
    return { ...order, items };
  });
}

export function updateOrderStatus(orderId: number, status: string): boolean {
  const db = getDb();
  const stmt = db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
  const result = stmt.run(status, orderId);
  return result.changes > 0;
}

export function getOrderStats(): { total_orders: number; total_revenue: number; pending_orders: number } {
  const db = getDb();

  const statsStmt = db.prepare(`
    SELECT 
      COUNT(*) as total_orders,
      SUM(total_price) as total_revenue,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders
    FROM orders
  `);

  return statsStmt.get() as { total_orders: number; total_revenue: number; pending_orders: number };
}
