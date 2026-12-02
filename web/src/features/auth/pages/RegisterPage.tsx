import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../stores/authStore';

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string(),
  workspace_name: z.string().min(2, 'Nama workspace minimal 2 karakter'),
}).refine((data) => data.password === data.password_confirmation, {
  message: 'Konfirmasi password tidak cocok',
  path: ['password_confirmation'],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/dashboard', { replace: true });
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Daftar OrderFlow</h1>
        <p className="text-sm text-slate-500 mt-2">
          Mulai kelola pesanan dengan lebih rapi
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Nama Lengkap" placeholder="Budi Santoso" error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" placeholder="nama@perusahaan.com" error={errors.email?.message} {...register('email')} />
        <Input label="Nama Usaha" placeholder="Budi Print" error={errors.workspace_name?.message} {...register('workspace_name')} />
        <Input label="Password" type="password" placeholder="Minimal 8 karakter" error={errors.password?.message} {...register('password')} />
        <Input label="Konfirmasi Password" type="password" placeholder="Ulangi password" error={errors.password_confirmation?.message} {...register('password_confirmation')} />

        {registerMutation.isError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
            Gagal mendaftar. Periksa data Anda.
          </div>
        )}

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Memproses...
            </>
          ) : (
            'Daftar'
          )}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <span className="text-slate-500">Sudah punya akun? </span>
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
          Masuk di sini
        </Link>
      </div>
    </div>
  );
}
