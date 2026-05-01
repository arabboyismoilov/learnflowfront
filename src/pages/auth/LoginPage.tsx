import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/api/auth';
import { useAuthStore } from '@/store/useAuthStore';

const loginSchema = z.object({
  email: z.string().email({ message: "To'g'ri email kiriting" }),
  password: z.string().min(6, { message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" }),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setLoading(true);
    try {
      const { access_token } = await authService.login(values);
      localStorage.setItem('access_token', access_token);
      
      const user = await authService.getMe();
      setAuth(user, access_token);
      
      toast.success('Xush kelibsiz!', {
        description: `Salom, ${user.full_name}`,
      });

      if (user.role === 'ADMIN') navigate('/admin/users');
      else if (user.role === 'TEACHER') navigate('/teacher');
      else navigate('/student');
      
    } catch (error: any) {
      toast.error('Xatolik', {
        description: error.response?.data?.detail || "Email yoki parol noto'g'ri",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 font-sans">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-2xl mb-4 shadow-lg shadow-indigo-200">L</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">LearnFlow</h1>
          <p className="text-slate-500 font-medium">Onlayn baholash va nazorat tizimi</p>
        </div>
        
        <Card className="border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-bold tracking-tight">Xush kelibsiz</CardTitle>
            <CardDescription className="text-slate-500">
              Davom etish uchun tizimga kiring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Email manzil
                </label>
                <input
                  {...register('email')}
                  className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none placeholder:text-slate-400"
                  placeholder="name@university.edu"
                />
                {errors.email && <p className="text-xs font-medium text-red-500 ml-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Maxfiy parol
                </label>
                <input
                  {...register('password')}
                  type="password"
                  className="flex h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2 text-sm transition-all focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none placeholder:text-slate-400"
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-xs font-medium text-red-500 ml-1">{errors.password.message}</p>}
              </div>

              <Button 
                type="submit" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-6 rounded-xl transition-all shadow-lg shadow-indigo-100 hover:shadow-indigo-200 active:scale-[0.98]"
                disabled={loading}
              >
                {loading ? 'Kirilmoqda...' : 'Tizimga kirish'}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="mt-8 text-center text-sm text-slate-400">
          &copy; 2024 LearnFlow Assessment System. Barcha huquqlar himoyalangan.
        </p>
      </div>
    </div>
  );
}
