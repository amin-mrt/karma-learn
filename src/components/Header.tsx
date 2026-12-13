// src/components/Header.tsx
'use client';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, Shield, GraduationCap, LogOut } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);


  // چک کردن وضعیت لاگین هنگام لود شدن هدر یا تغییر مسیر
  useEffect(() => {
    const userRole = Cookies.get('userRole');
    setRole(userRole || null);
    setUserName(localStorage.getItem('userName')); // <-- خواندن نام
  }, [pathname]);

  const handleLogout = () => {
    Cookies.remove('userRole');
    setRole(null);
    router.push('/');
  };

  const isLoggedIn = role !== null;
  const homePath = role === 'ADMIN' ? '/admin' : role === 'TEACHER' ? '/teacher' : '/dashboard';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/40 bg-white/60 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto flex h-20 items-center justify-between px-6">

        {/* لوگو */}
        <Link href={isLoggedIn ? homePath : "/"} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
            <span className="text-white font-bold text-xl">K</span>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-800">
            کارما<span className="text-indigo-600">لرن</span>
          </span>
        </Link>

        {/* منوی وسط - هوشمند بر اساس نقش */}
        {isLoggedIn && (
          <nav className="hidden md:flex items-center gap-2 bg-slate-100/50 p-1.5 rounded-full border border-white/50">
            {role === 'ADMIN' && (
              <Link href="/admin" className={`px-5 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 ${pathname.startsWith('/admin') ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white'}`}>
                <Shield className="w-4 h-4" /> پنل مدیریت سیستم
              </Link>
            )}
            {role === 'TEACHER' && (
              <Link href="/teacher" className={`px-5 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 ${pathname.startsWith('/teacher') ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white'}`}>
                <LayoutDashboard className="w-4 h-4" /> پنل مدیریت
              </Link>
            )}
            {role === 'STUDENT' && (
              <>
                <Link href="/dashboard" className={`px-5 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 ${pathname === '/dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white'}`}>
                  <LayoutDashboard className="w-4 h-4" /> داشبورد
                </Link>
                <Link href="/courses" className={`px-5 py-2 text-sm font-medium rounded-full transition-all duration-300 flex items-center gap-2 ${pathname === '/courses' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white'}`}>
                  <GraduationCap className="w-4 h-4" /> دوره‌ها
                </Link>
              </>
            )}
          </nav>
        )}

        {/* بخش کاربر (نام و دکمه خروج) */}
        {isLoggedIn && (
          <div className="flex items-center gap-4">
            <div className="hidden text-sm text-left md:block">
              <p className="font-bold text-slate-800">
                {role === 'ADMIN' ? 'مدیر سیستم' : role === 'TEACHER' ? (userName || 'استاد') : (userName || 'دانش‌آموز')}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {role === 'ADMIN' ? 'مدیر' : role === 'TEACHER' ? 'دبیر' : 'دانش‌آموز'}
              </p>
            </div>

            {/* دکمه خروج */}
            <button
              onClick={handleLogout}
              title="خروج از حساب"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors border border-red-100 font-bold text-sm"
            >
              <LogOut className="w-4 h-4" />
              خروج
            </button>
          </div>
        )}

      </div>
    </header>
  );
}