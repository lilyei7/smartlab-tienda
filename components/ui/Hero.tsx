'use client';

import { motion } from 'framer-motion';

export default function Hero() {
  return (
    <div className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-black">
      {/* Background effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black z-10" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-50 grayscale" />
      </div>

      <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-green-500 font-bold tracking-widest text-sm md:text-base mb-4 uppercase">
            Rendimiento Superior
          </h2>
          <h1 className="text-5xl md:text-8xl font-black text-white mb-6 tracking-tighter leading-tight">
            POTENCIA TU <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
              EVOLUCIÓN
            </span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Suplementación farmacéutica de grado avanzado para atletas que exigen resultados reales. 
            Ciencia y potencia en cada dosis.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-green-600 hover:bg-green-500 text-black font-bold rounded-full transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(34,197,94,0.5)]">
              VER CATÁLOGO
            </button>
            <button className="px-8 py-4 bg-transparent border border-white/20 hover:bg-white/10 text-white font-bold rounded-full transition-all">
              CONOCER MÁS
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
