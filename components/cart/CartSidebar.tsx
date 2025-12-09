'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft, CreditCard, Truck } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import Image from 'next/image';

export default function CartSidebar() {
  const { cart, isCartOpen, closeCart, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const [view, setView] = useState<'cart' | 'checkout' | 'createPassword'>('cart');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [tempUserId, setTempUserId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    shippingAddress: '',
    phone: '',
    email: ''
  });

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: ''
  });

  // Reset view when closed
  useEffect(() => {
    if (!isCartOpen) {
      setTimeout(() => {
        setView('cart');
        setError('');
        setSuccess(false);
        setUserEmail('');
        setTempUserId(null);
        setPasswordData({ password: '', confirmPassword: '' });
      }, 300);
    }
  }, [isCartOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let token = localStorage.getItem('auth_token');
      
      // Si no hay token, registrar automáticamente al usuario
      if (!token) {
        // Validar que todos los campos requeridos estén completos
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.shippingAddress || !formData.phone) {
          setError('Por favor completa todos los campos');
          setIsLoading(false);
          return;
        }

        // Generar una contraseña temporal
        const tempPassword = Math.random().toString(36).slice(-12) + 'Temp123!';
        
        // Registrar al usuario
        const registerResponse = await fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'register',
            email: formData.email,
            password: tempPassword,
            name: `${formData.firstName} ${formData.lastName}`
          })
        });

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          setError(registerData.error || 'Error al registrar usuario');
          setIsLoading(false);
          return;
        }

        // Guardar el ID temporal del usuario para actualizar contraseña después
        setTempUserId(registerData.userId);
        setUserEmail(formData.email);
        
        // Cambiar a vista de crear contraseña
        setView('createPassword');
        setIsLoading(false);
        return;
      }

      // Si ya hay token, proceder con el pedido normalmente
      await processOrder(token);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error');
      setIsLoading(false);
    }
  };

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validar contraseñas
      if (passwordData.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        setIsLoading(false);
        return;
      }

      if (passwordData.password !== passwordData.confirmPassword) {
        setError('Las contraseñas no coinciden');
        setIsLoading(false);
        return;
      }

      // Actualizar la contraseña del usuario
      const updateResponse = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'updatePassword',
          userId: tempUserId,
          password: passwordData.password
        })
      });

      const updateData = await updateResponse.json();

      if (!updateResponse.ok) {
        setError(updateData.error || 'Error al actualizar contraseña');
        setIsLoading(false);
        return;
      }

      // Ahora hacer login con la nueva contraseña
      const loginResponse = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'login',
          email: userEmail,
          password: passwordData.password
        })
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        setError(loginData.error || 'Error al iniciar sesión');
        setIsLoading(false);
        return;
      }

      // Guardar token y proceder con el pedido
      localStorage.setItem('auth_token', loginData.token);
      localStorage.setItem('user', JSON.stringify(loginData.user));
      
      await processOrder(loginData.token);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error');
      setIsLoading(false);
    }
  };

  const processOrder = async (token: string) => {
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
  };

  const renderContent = () => {
    if (cart.length === 0 && !success) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-4">
            <ShoppingCart size={40} className="text-zinc-600" />
          </div>
          <h3 className="text-xl font-bold text-white">Tu carrito está vacío</h3>
          <p className="text-zinc-500 max-w-xs">
            Parece que aún no has agregado productos. Explora nuestro catálogo para empezar.
          </p>
          <button
            onClick={closeCart}
            className="mt-4 px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg font-medium transition-colors"
          >
            Volver a la tienda
          </button>
        </div>
      );
    }

    if (success) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
            <Truck size={40} className="text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">¡Pedido Exitoso!</h3>
          <p className="text-zinc-400">
            Tu orden ha sido procesada correctamente. Te redirigiremos a los detalles en un momento.
          </p>
        </div>
      );
    }

    if (view === 'cart') {
      return (
        <div className="space-y-6">
          {cart.map((item) => (
            <motion.div
              layout
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="flex gap-4 bg-zinc-900/30 p-4 rounded-xl border border-zinc-800/50"
            >
              <div className="relative w-20 h-20 bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-contain p-2"
                />
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-white font-bold text-sm line-clamp-1">{item.name}</h4>
                  <p className="text-green-500 font-bold text-sm mt-1">
                    ${item.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-3 bg-zinc-900 rounded-lg p-1">
                    <button
                      onClick={() => updateQuantity(item.name, item.quantity - 1)}
                      className="text-zinc-400 hover:text-white w-6 h-6 flex items-center justify-center"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-xs font-bold text-white w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.name, item.quantity + 1)}
                      className="text-zinc-400 hover:text-white w-6 h-6 flex items-center justify-center"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.name)}
                    className="p-2 text-zinc-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      );
    }

    if (view === 'checkout') {
      return (
        <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Información Personal</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs text-zinc-500">Nombre</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-zinc-500">Apellido</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500">Teléfono</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Envío</h3>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500">Dirección Completa</label>
              <textarea
                name="shippingAddress"
                value={formData.shippingAddress}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors resize-none"
              />
            </div>
          </div>

          <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
            <div className="flex items-center gap-3 mb-2">
              <CreditCard size={20} className="text-green-500" />
              <span className="text-white font-bold">Pago contra entrega</span>
            </div>
            <p className="text-xs text-zinc-500">
              Pagarás en efectivo o tarjeta al recibir tu pedido.
            </p>
          </div>
        </form>
      );
    }

    if (view === 'createPassword') {
      return (
        <form id="password-form" onSubmit={handleCreatePassword} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <Truck size={32} className="text-green-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">¡Casi listo!</h3>
              <p className="text-zinc-400 text-sm">
                Crea una contraseña para tu cuenta y completa tu compra
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-zinc-500">Contraseña</label>
              <input
                type="password"
                name="password"
                value={passwordData.password}
                onChange={handlePasswordChange}
                required
                minLength={6}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500">Confirmar Contraseña</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                placeholder="Repite tu contraseña"
              />
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/50 p-4 rounded-xl">
            <p className="text-xs text-blue-400">
              Tu cuenta se creará con el email: <strong>{userEmail}</strong>
            </p>
          </div>
        </form>
      );
    }

    return null;
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[450px] bg-zinc-950 border-l border-zinc-800 z-[70] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
              <div className="flex items-center gap-3">
                {(view === 'checkout' || view === 'createPassword') && (
                  <button 
                    onClick={() => setView('cart')}
                    className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
                  >
                    <ArrowLeft size={20} className="text-zinc-400" />
                  </button>
                )}
                <h2 className="text-xl font-black text-white tracking-tight">
                  {view === 'cart' ? 'TU CARRITO' : view === 'checkout' ? 'FINALIZAR COMPRA' : view === 'createPassword' ? 'CREAR CUENTA' : 'TU CARRITO'}
                </h2>
                {view === 'cart' && (
                  <span className="bg-green-500/10 text-green-500 text-xs font-bold px-2 py-1 rounded-full">
                    {cart.length} ITEMS
                  </span>
                )}
              </div>
              <button
                onClick={closeCart}
                className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {renderContent()}
            </div>

            {/* Footer */}
            {cart.length > 0 && !success && (
              <div className="p-6 border-t border-zinc-800 bg-zinc-900/50">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-zinc-400 text-sm">
                    <span>Subtotal</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400 text-sm">
                    <span>Envío</span>
                    <span>$50.00</span>
                  </div>
                  <div className="flex justify-between text-white font-black text-xl pt-3 border-t border-zinc-800">
                    <span>Total</span>
                    <span>${(total + 50).toFixed(2)}</span>
                  </div>
                </div>

                {view === 'cart' ? (
                  <button
                    onClick={() => setView('checkout')}
                    className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <span>CONTINUAR COMPRA</span>
                    <ArrowRight size={20} />
                  </button>
                ) : view === 'checkout' ? (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={isLoading}
                    className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {isLoading ? 'PROCESANDO...' : 'CONFIRMAR PEDIDO'}
                  </button>
                ) : view === 'createPassword' ? (
                  <button
                    type="submit"
                    form="password-form"
                    disabled={isLoading}
                    className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-4 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {isLoading ? 'CREANDO CUENTA...' : 'CREAR CUENTA Y COMPRAR'}
                  </button>
                ) : null}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}