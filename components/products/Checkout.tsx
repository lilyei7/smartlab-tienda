'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export default function Checkout() {
  const { cart, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    shippingAddress: '',
    phone: '',
    firstName: '',
    lastName: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRemoveItem = (name: string) => {
    removeFromCart(name);
  };

  const handleQuantityChange = (name: string, newQuantity: number) => {
    updateQuantity(name, newQuantity);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setError('Por favor inicia sesión para realizar el pedido');
        setIsLoading(false);
        return;
      }

      const orderItems = cart.map(item => ({
        product_name: item.name,
        product_price: item.price,
        quantity: item.quantity
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: orderItems,
          totalPrice: total + 50, // Including shipping
          shippingAddress: `${formData.firstName} ${formData.lastName}, ${formData.shippingAddress}`,
          phone: formData.phone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Error al procesar el pedido');
        setIsLoading(false);
        return;
      }

      setSuccess(true);
      clearCart();
      setTimeout(() => {
        window.location.href = `/orders/${data.orderId}`;
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error');
      setIsLoading(false);
    }
  };

  if (cart.length === 0 && !success) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart size={48} className="mx-auto mb-4 text-zinc-600" />
          <h2 className="text-2xl font-bold mb-2">Carrito vacío</h2>
          <p className="text-zinc-400">Agregue productos antes de continuar</p>
          <a href="/" className="text-green-500 hover:text-green-400 mt-4 inline-block">
            Volver al catálogo
          </a>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-black text-white py-12"
    >
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-black text-white mb-12">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
            CHECKOUT
          </span>
        </h1>

        {success && (
          <div className="bg-green-500/20 border border-green-500 text-green-300 px-4 py-3 rounded-lg mb-4">
            ¡Pedido creado exitosamente! Redirigiendo...
          </div>
        )}

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Información Personal</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="Nombre"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    className="bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500"
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Apellido"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    className="bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Dirección de Envío</h3>
                <textarea
                  name="shippingAddress"
                  placeholder="Dirección completa"
                  value={formData.shippingAddress}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500"
                  rows={3}
                />
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Contacto</h3>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Teléfono"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded focus:outline-none focus:border-green-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Procesando...' : 'Completar Pedido'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 h-fit sticky top-4">
            <h3 className="text-xl font-bold text-white mb-4">Resumen del Pedido</h3>

            <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center pb-4 border-b border-zinc-700">
                  <div className="flex-1">
                    <p className="text-white font-semibold">{item.name}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => handleQuantityChange(item.name, item.quantity - 1)}
                        className="text-zinc-400 hover:text-white p-1"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-zinc-400 text-sm bg-zinc-800 px-2 py-1 rounded">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.name, item.quantity + 1)}
                        className="text-zinc-400 hover:text-white p-1"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <p className="text-green-400 text-sm">${item.price.toFixed(2)} c/u</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    <button
                      onClick={() => handleRemoveItem(item.name)}
                      className="text-red-500 hover:text-red-400 mt-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-zinc-700 pt-4">
              <div className="flex justify-between text-white mb-2">
                <span>Subtotal:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white mb-2">
                <span>Envío:</span>
                <span>$50.00</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-green-400 border-t border-zinc-700 pt-4">
                <span>Total:</span>
                <span>${(total + 50).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
