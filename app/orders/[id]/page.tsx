'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/ui/Navbar';
import { ArrowLeft, Loader } from 'lucide-react';
import Link from 'next/link';

interface Order {
  id: number;
  user_id: number;
  status: string;
  total_price: number;
  shipping_address: string;
  phone: string;
  created_at: string;
  items: Array<{
    product_name: string;
    product_price: number;
    quantity: number;
  }>;
}

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError('Please log in');
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/orders/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) {
          setError('Order not found');
          setIsLoading(false);
          return;
        }

        const data = await res.json();
        setOrder(data);
      } catch (err: any) {
        setError(err.message || 'Error loading order');
      } finally {
        setIsLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-black text-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <Loader size={48} className="animate-spin text-green-500" />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-black text-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-400 mb-4">{error}</h2>
            <Link href="/" className="text-green-500 hover:text-green-400">
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'processing':
        return 'bg-blue-500/20 text-blue-400';
      case 'shipped':
        return 'bg-purple-500/20 text-purple-400';
      case 'cancelled':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-zinc-500/20 text-zinc-400';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      processing: 'Procesando',
      shipped: 'Enviado',
      completed: 'Completado',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="py-12 px-4"
      >
        <div className="container mx-auto max-w-4xl">
          <Link href="/" className="flex items-center gap-2 text-green-500 hover:text-green-400 mb-8">
            <ArrowLeft size={20} />
            Volver
          </Link>

          <h1 className="text-4xl font-black text-white mb-8">
            Pedido <span className="text-green-500">#{order.id}</span>
          </h1>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
            >
              <p className="text-zinc-400 text-sm mb-2">ESTADO</p>
              <p className={`text-lg font-bold px-3 py-1 rounded-full w-fit ${getStatusColor(order.status)}`}>
                {getStatusLabel(order.status)}
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
            >
              <p className="text-zinc-400 text-sm mb-2">TOTAL</p>
              <p className="text-2xl font-black text-green-400">${order.total_price.toFixed(2)}</p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
            >
              <p className="text-zinc-400 text-sm mb-2">FECHA</p>
              <p className="text-lg font-semibold text-white">{new Date(order.created_at).toLocaleDateString('es-ES')}</p>
            </motion.div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Items */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">Artículos</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-start pb-4 border-b border-zinc-700">
                    <div>
                      <p className="text-white font-semibold">{item.product_name}</p>
                      <p className="text-zinc-400 text-sm">Cantidad: {item.quantity}</p>
                      <p className="text-green-400 text-sm">${item.product_price.toFixed(2)} c/u</p>
                    </div>
                    <p className="text-white font-bold">${(item.product_price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Shipping Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">Información de Envío</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-zinc-400 text-sm mb-1">DIRECCIÓN</p>
                  <p className="text-white">{order.shipping_address}</p>
                </div>
                <div>
                  <p className="text-zinc-400 text-sm mb-1">TELÉFONO</p>
                  <p className="text-white">{order.phone}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
