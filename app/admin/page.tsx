'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/ui/Navbar';
import { BarChart3, Users, ShoppingBag, DollarSign, LogOut, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Order {
  id: number;
  user_id: number;
  status: string;
  total_price: number;
  created_at: string;
}

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({
    total_orders: 0,
    total_revenue: 0,
    pending_orders: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'users'>('dashboard');
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('auth_token');

      if (!storedUser || !token) {
        setIsLoginMode(true);
        setIsLoading(false);
        return;
      }

      const parsedUser = JSON.parse(storedUser);

      if (parsedUser.role !== 'admin') {
        setIsLoginMode(true);
        setIsLoading(false);
        return;
      }

      setUser(parsedUser);
      loadData(token);
    };

    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          username: loginData.username,
          password: loginData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginError(data.error || 'Credenciales incorrectas');
        return;
      }

      const parsedUser = data.user;
      if (parsedUser.role !== 'admin') {
        setLoginError('Acceso denegado. Solo administradores.');
        return;
      }

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(parsedUser));

      setUser(parsedUser);
      setIsLoginMode(false);
      loadData(data.token);
    } catch (error) {
      setLoginError('Error de conexión');
    }
  };

  const loadData = async (token: string) => {
    try {
      setIsLoading(true);

      // Load orders
      const ordersRes = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const ordersData = await ordersRes.json();
      setOrders(ordersData.orders || []);
      setStats(ordersData.stats);

      // Load users
      const usersRes = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        loadData(token);
      }
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  if (isLoginMode) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8">
            <div className="text-center mb-6">
              <Lock className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-black text-white mb-2">Panel Admin</h2>
              <p className="text-zinc-400 text-sm">Acceso restringido a administradores</p>
            </div>

            {loginError && (
              <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">Usuario</label>
                <input
                  type="text"
                  value={loginData.username}
                  onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="admin"
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">Contraseña</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-2 rounded transition-colors"
              >
                Acceder al Panel
              </button>
            </form>

            <div className="text-center mt-4">
              <p className="text-zinc-400 text-sm">
                Credenciales de prueba:<br />
                <strong>Usuario: admin</strong><br />
                <strong>Contraseña: admin123</strong>
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-zinc-950 border-r border-zinc-800 p-6">
          <div className="mb-8">
            <h2 className="text-2xl font-black text-white tracking-tighter">ADMIN</h2>
            <p className="text-zinc-500 text-sm">{user?.name || 'Admin'}</p>
          </div>

          <nav className="space-y-2 mb-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-green-600 text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'orders'
                  ? 'bg-green-600 text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Pedidos
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'users'
                  ? 'bg-green-600 text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Usuarios
            </button>
          </nav>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors"
          >
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-8">
            {activeTab === 'dashboard' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h1 className="text-4xl font-black text-white mb-8">Dashboard</h1>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-zinc-400 text-sm mb-2">Total Pedidos</p>
                        <p className="text-3xl font-bold text-white">{stats.total_orders}</p>
                      </div>
                      <ShoppingBag className="text-green-500" size={32} />
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-zinc-400 text-sm mb-2">Ingresos Totales</p>
                        <p className="text-3xl font-bold text-white">${stats.total_revenue?.toFixed(2) || '0.00'}</p>
                      </div>
                      <DollarSign className="text-green-500" size={32} />
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-zinc-400 text-sm mb-2">Pedidos Pendientes</p>
                        <p className="text-3xl font-bold text-yellow-400">{stats.pending_orders}</p>
                      </div>
                      <BarChart3 className="text-yellow-500" size={32} />
                    </div>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="bg-zinc-900 border border-zinc-800 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-zinc-400 text-sm mb-2">Total Usuarios</p>
                        <p className="text-3xl font-bold text-white">{users.length}</p>
                      </div>
                      <Users className="text-green-500" size={32} />
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {activeTab === 'orders' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h1 className="text-4xl font-black text-white mb-8">Pedidos</h1>

                <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-zinc-800">
                        <tr>
                          <th className="px-6 py-3 text-left text-white font-semibold">ID</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Usuario</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Monto</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Estado</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Fecha</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map(order => (
                          <tr key={order.id} className="border-t border-zinc-800 hover:bg-zinc-800/50">
                            <td className="px-6 py-3 text-white">#{order.id}</td>
                            <td className="px-6 py-3 text-zinc-400">User {order.user_id}</td>
                            <td className="px-6 py-3 text-green-400">${order.total_price.toFixed(2)}</td>
                            <td className="px-6 py-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                order.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                                order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-red-500/20 text-red-400'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-zinc-400">{new Date(order.created_at).toLocaleDateString()}</td>
                            <td className="px-6 py-3">
                              <select
                                value={order.status}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                className="bg-zinc-700 border border-zinc-600 text-white px-2 py-1 rounded text-sm focus:outline-none focus:border-green-500"
                              >
                                <option value="pending">Pendiente</option>
                                <option value="processing">Procesando</option>
                                <option value="shipped">Enviado</option>
                                <option value="completed">Completado</option>
                                <option value="cancelled">Cancelado</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h1 className="text-4xl font-black text-white mb-8">Usuarios</h1>

                <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-zinc-800">
                        <tr>
                          <th className="px-6 py-3 text-left text-white font-semibold">Nombre</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Email</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Rol</th>
                          <th className="px-6 py-3 text-left text-white font-semibold">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id} className="border-t border-zinc-800 hover:bg-zinc-800/50">
                            <td className="px-6 py-3 text-white">{u.name}</td>
                            <td className="px-6 py-3 text-zinc-400">{u.email}</td>
                            <td className="px-6 py-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                u.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-zinc-400">{new Date(u.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
