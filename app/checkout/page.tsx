import Navbar from '@/components/ui/Navbar';
import Checkout from '@/components/products/Checkout';

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <Checkout />
    </main>
  );
}
