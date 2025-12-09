'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Info } from 'lucide-react';
import { Product } from '@/types';
import Image from 'next/image';
import { useCart } from '@/contexts/CartContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [showQuantity, setShowQuantity] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const { addToCart, openCart } = useCart();

  const handleAddToCart = () => {
    addToCart({
      name: product.name,
      price: parseFloat(product.price),
      image: product.image,
      quantity: quantity
    });
    setIsAdded(true);
    setShowQuantity(false);
    setShowOverlay(false);
    setQuantity(1);
    setTimeout(() => setIsAdded(false), 2000);
    openCart();
  };

  const handleBuyClick = () => {
    if (!showQuantity) {
      setShowQuantity(true);
      setShowOverlay(true);
    } else {
      handleAddToCart();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -10 }}
      className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-green-500/50 transition-colors duration-300"
    >
      {/* Image Container */}
      <div className="relative h-64 w-full bg-zinc-950 p-6 flex items-center justify-center overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent transition-opacity duration-300 z-10 ${
          showOverlay ? 'opacity-100' : 'opacity-0 md:group-hover:opacity-100'
        }`} />
        
        <motion.div
          whileHover={{ scale: 1.1, rotate: 2 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="relative w-full h-full"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          />
        </motion.div>

        {/* Quick Actions Overlay - Mobile & Desktop */}
        <div className={`absolute bottom-0 left-0 right-0 p-4 transition-transform duration-300 z-20 flex gap-2 justify-center ${
          showOverlay ? 'translate-y-0' : 'translate-y-full md:group-hover:translate-y-0'
        }`}>
          <div className="flex items-center gap-2">
            {showQuantity && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-1 bg-zinc-800 px-3 py-2 rounded-full"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuantity(Math.max(1, quantity - 1));
                  }}
                  className="text-white hover:text-green-400 w-6 h-6 flex items-center justify-center"
                >
                  −
                </button>
                <span className="text-white font-semibold min-w-6 text-center">{quantity}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuantity(quantity + 1);
                  }}
                  className="text-white hover:text-green-400 w-6 h-6 flex items-center justify-center"
                >
                  +
                </button>
              </motion.div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleBuyClick();
              }}
              className={`p-4 rounded-full transition-colors shadow-lg min-w-[48px] min-h-[48px] flex items-center justify-center ${
                isAdded
                  ? 'bg-green-500 text-black shadow-green-900/20'
                  : 'bg-green-600 text-black hover:bg-green-500 shadow-green-900/20'
              }`}
            >
              <ShoppingCart size={24} />
            </button>
          </div>
          <button 
            onClick={(e) => e.stopPropagation()}
            className="p-4 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition-colors border border-zinc-700 min-w-[48px] min-h-[48px] flex items-center justify-center"
          >
            <Info size={24} />
          </button>
        </div>

        {/* Mobile Touch Overlay */}
        <div 
          className="absolute inset-0 md:hidden z-15 cursor-pointer"
          onClick={() => setShowOverlay(!showOverlay)}
        />
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-green-500 tracking-wider uppercase bg-green-500/10 px-2 py-1 rounded">
            Smart Nova
          </span>
          <span className="text-zinc-500 text-xs">In Stock</span>
        </div>
        
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-green-400 transition-colors">
          {product.name}
        </h3>
        
        <p className="text-zinc-400 text-sm mb-4 line-clamp-2 h-10">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-800">
          <div className="flex flex-col">
            <span className="text-zinc-500 text-xs uppercase tracking-wider">Precio</span>
            <span className="text-2xl font-black text-white">{product.price}</span>
          </div>
          <button 
            onClick={handleBuyClick}
            className="text-sm font-bold text-white hover:text-green-400 transition-colors flex items-center gap-1 px-4 py-2 rounded-lg hover:bg-zinc-800 min-h-[44px] min-w-[80px] flex items-center justify-center"
          >
            COMPRAR
          </button>
        </div>
      </div>
    </motion.div>
  );
}
