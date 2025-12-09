'use client';

import Navbar from '@/components/ui/Navbar';
import Hero from '@/components/ui/Hero';
import ProductCard from '@/components/products/ProductCard';
import { products } from '@/data/products';

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black">
      <Navbar />
      <Hero />
      
      <section className="py-20 px-4 relative">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] right-0 w-[500px] h-[500px] bg-green-600/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-[20%] left-0 w-[500px] h-[500px] bg-emerald-900/10 rounded-full blur-[100px]" />
        </div>

        <div className="container mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-green-500 font-bold tracking-widest text-sm mb-2 uppercase">
                Catálogo Completo
              </h2>
              <h3 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
                NUESTROS <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">PRODUCTOS</span>
              </h3>
            </div>
            <p className="text-zinc-400 max-w-md text-sm md:text-base">
              Explora nuestra gama de suplementos de alto rendimiento diseñados para llevar tu físico al siguiente nivel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <ProductCard key={index} product={product} />
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-zinc-950 border-t border-zinc-900 py-12">
        <div className="container mx-auto px-4 text-center">
          <h4 className="text-2xl font-black text-white mb-4 tracking-tighter">SMART NOVA</h4>
          <p className="text-zinc-500 text-sm">
            © {new Date().getFullYear()} Smart Nova Pharmaceutical. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </main>
  );
}
