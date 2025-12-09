import AuthForm from '@/components/auth/AuthForm';
import Navbar from '@/components/ui/Navbar';

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4">
        <AuthForm type="register" />
      </div>
    </main>
  );
}
