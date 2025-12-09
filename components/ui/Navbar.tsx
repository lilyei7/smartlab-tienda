'use client';

import Link from 'next/link';
import { ShoppingCart, Menu, Search, LogOut, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '@/contexts/CartContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { cartCount, openCart } = useCart();

  useEffect(() => {
    // Check user auth
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0">
              <span className="text-2xl font-black tracking-tighter text-white">
                SMART<span className="text-green-500">LAB</span>
              </span>
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <Link href="/" className="text-gray-300 hover:text-green-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">Inicio</Link>
                <Link href="#" className="text-gray-300 hover:text-green-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">Productos</Link>
                <Link href="#" className="text-gray-300 hover:text-green-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">Nosotros</Link>
                <Link href="#" className="text-gray-300 hover:text-green-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">Contacto</Link>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <button className="p-2 text-gray-400 hover:text-white transition-colors">
                <Search className="h-6 w-6" />
              </button>
              <button 
                onClick={() => openCart()}
                className="p-2 text-gray-400 hover:text-white transition-colors relative"
              >
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-black transform translate-x-1/4 -translate-y-1/4 bg-green-500 rounded-full"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </button>
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-300">{user.name}</span>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="text-xs bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded transition-colors">
                      Admin
                    </Link>
                  )}
                  <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-white transition-colors">
                    <LogOut className="h-6 w-6" />
                  </button>
                </div>
              ) : (
                <Link href="/auth/login" className="p-2 text-gray-400 hover:text-white transition-colors">
                  <User className="h-6 w-6" />
                </Link>
              )}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-black border-b border-white/10"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link href="#" className="text-gray-300 hover:text-green-400 block px-3 py-2 rounded-md text-base font-medium">Productos</Link>
            <Link href="#" className="text-gray-300 hover:text-green-400 block px-3 py-2 rounded-md text-base font-medium">Nosotros</Link>
            <Link href="#" className="text-gray-300 hover:text-green-400 block px-3 py-2 rounded-md text-base font-medium">Blog</Link>
            <Link href="#" className="text-gray-300 hover:text-green-400 block px-3 py-2 rounded-md text-base font-medium">Contacto</Link>
          </div>
        </motion.div>
      )}
    </nav>
  );
}
