import { Link } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Masuk ke OrderFlow</h1>
        <p className="text-sm text-slate-500 mt-2">
          Kelola pesanan dari customer hingga selesai
        </p>
      </div>

      <LoginForm />

      <div className="mt-6 text-center text-sm">
        <span className="text-slate-500">Belum punya akun? </span>
        <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
          Daftar sekarang
        </Link>
      </div>
    </div>
  );
}
