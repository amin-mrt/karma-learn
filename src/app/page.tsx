// src/app/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  
  if (!id || !password) {
    setError('لطفا تمام فیلدها را پر کنید');
    return;
  }

  setIsLoading(true);

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nationalId: id, password }),
    });

    const data = await response.json();

    if (response.ok) {
  localStorage.setItem('userRole', data.role);
  localStorage.setItem('userId', data.id);
  localStorage.setItem('userName', `${data.name} ${data.family}`); // <-- این خط اضافه شود
  
  if (data.role === 'ADMIN') router.push('/admin');
  else if (data.role === 'TEACHER') router.push('/teacher');
  else router.push('/dashboard');
  
  router.refresh();
}

  } catch (err) {
    setError('خطا در ارتباط با سرور');
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="glass-panel w-full max-w-md p-10 rounded-[2rem] relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">ورود به کارما</h1>
          <p className="text-slate-500 font-medium">لطفا اطلاعات خود را وارد کنید</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">کد ملی / شماره پرسنلی</label>
            <input 
              type="text" 
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="دانش‌آموز: 1234 | معلم: teacher"
              className="w-full px-5 py-4 rounded-2xl bg-white/80 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all duration-300 text-slate-800 placeholder:text-slate-400 font-medium dir-ltr text-left"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">رمز عبور</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 rounded-2xl bg-white/80 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all duration-300 text-slate-800 placeholder:text-slate-400 font-medium dir-ltr text-left"
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-4 mt-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold text-lg shadow-xl shadow-slate-900/20 hover:shadow-slate-900/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            {isLoading ? 'در حال بررسی...' : 'ورود به سیستم'}
          </button>
        </form>
      </div>
    </div>
  );
}